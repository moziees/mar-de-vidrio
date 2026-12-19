// Mar de Vidrio en ventana propia (Tauri). Arranca ABRIR_FORJAS_PC.sh, carga la app y al cerrar apaga todo.
use std::io::{BufRead, BufReader, Read};
use std::os::unix::process::CommandExt;
use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::{Arc, Mutex};
use tauri::webview::{DownloadEvent, NewWindowResponse};
use tauri::{Manager, RunEvent, Url, WebviewUrl, WebviewWindowBuilder};

static GRUPO: AtomicU32 = AtomicU32::new(0);
static VENTANAS: AtomicU32 = AtomicU32::new(0);

fn carpeta_del_proyecto() -> Option<PathBuf> {
    let exe = std::env::current_exe().ok()?.canonicalize().ok()?;
    exe.ancestors().skip(1).take(4).find(|d| d.join("ABRIR_FORJAS_PC.sh").is_file()).map(PathBuf::from)
}

fn apagar() {
    let g = GRUPO.swap(0, Ordering::SeqCst);
    if g != 0 {
        let _ = Command::new("kill").args(["-TERM", "--", &format!("-{g}")]).status();
    }
}

fn sin_pisar(dir: PathBuf, nombre: &std::ffi::OsStr) -> PathBuf {
    let base = PathBuf::from(nombre);
    let tronco = base.file_stem().and_then(|s| s.to_str()).unwrap_or("archivo").to_string();
    let ext = base.extension().and_then(|s| s.to_str()).map(|e| format!(".{e}")).unwrap_or_default();
    let mut ruta = dir.join(&base);
    let mut n = 1;
    while ruta.exists() {
        ruta = dir.join(format!("{tronco} ({n}){ext}"));
        n += 1;
    }
    ruta
}

fn ventana<'a>(app: &'a tauri::AppHandle, etiqueta: &str, url: WebviewUrl, datos: PathBuf) -> WebviewWindowBuilder<'a, tauri::Wry, tauri::AppHandle> {
    let a = app.clone();
    let b = app.clone();
    let d = datos.clone();
    WebviewWindowBuilder::new(app, etiqueta, url)
        .title("Mar de Vidrio")
        .inner_size(1280.0, 820.0)
        .data_directory(datos)
        .disable_drag_drop_handler()
        .enable_clipboard_access()
        .on_download(move |_, ev| {
            if let DownloadEvent::Requested { destination, .. } = ev {
                if let (Ok(dir), Some(nombre)) = (b.path().download_dir(), destination.file_name().map(|n| n.to_owned())) {
                    let _ = std::fs::create_dir_all(&dir);
                    *destination = sin_pisar(dir, &nombre);
                }
            }
            true
        })
        .on_new_window(move |url, features| {
            let local = url.host_str() == Some("127.0.0.1") || url.scheme() == "blob" || url.scheme() == "about";
            if !local {
                let _ = Command::new("xdg-open").arg(url.as_str()).spawn();
                return NewWindowResponse::Deny;
            }
            let n = VENTANAS.fetch_add(1, Ordering::SeqCst);
            match ventana(&a, &format!("v{n}"), WebviewUrl::External("about:blank".parse().unwrap()), d.clone())
                .window_features(features)
                .build()
            {
                Ok(window) => NewWindowResponse::Create { window },
                Err(_) => NewWindowResponse::Deny,
            }
        })
}

fn mostrar(app: &tauri::AppHandle, texto: &str) {
    if let Some(w) = app.get_webview_window("main") {
        let js = texto.replace('\\', "\\\\").replace('`', "\\`").replace('$', "\\$");
        let _ = w.eval(&format!("document.getElementById('t').textContent=`{js}`"));
    }
}

fn arrancar(app: tauri::AppHandle, proyecto: PathBuf) {
    let hijo = Command::new("bash")
        .arg(proyecto.join("ABRIR_FORJAS_PC.sh"))
        .env("MDV_SIN_NAVEGADOR", "1")
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .process_group(0)
        .spawn();
    let mut hijo = match hijo {
        Ok(h) => h,
        Err(e) => return mostrar(&app, &format!("No pude arrancar el lanzador: {e}")),
    };
    GRUPO.store(hijo.id(), Ordering::SeqCst);
    let errores = Arc::new(Mutex::new(String::new()));
    let (guardar, mut err) = (errores.clone(), BufReader::new(hijo.stderr.take().unwrap()));
    std::thread::spawn(move || {
        let mut trozo = [0u8; 4096];
        while let Ok(n) = err.read(&mut trozo) {
            if n == 0 { break; }
            let mut e = guardar.lock().unwrap();
            e.push_str(&String::from_utf8_lossy(&trozo[..n]));
            if e.len() > 4000 {
                let mut c = e.len() - 3000;
                while !e.is_char_boundary(c) { c += 1; }
                e.drain(..c);
            }
        }
    });
    std::thread::spawn(move || {
        let salida = BufReader::new(hijo.stdout.take().unwrap());
        for linea in salida.lines().map_while(Result::ok) {
            if let Some(u) = linea.strip_prefix("MDV_URL=") {
                if let (Ok(url), Some(w)) = (Url::parse(u), app.get_webview_window("main")) {
                    let _ = w.navigate(url);
                }
            }
        }
        let _ = hijo.wait();
        if GRUPO.load(Ordering::SeqCst) != 0 {
            std::thread::sleep(std::time::Duration::from_millis(400));
            mostrar(&app, &format!("Mar de Vidrio no ha podido arrancar:\n\n{}", errores.lock().unwrap()));
        }
    });
}

fn main() {
    let app = tauri::Builder::default()
        .setup(|app| {
            let h = app.handle().clone();
            let proyecto = carpeta_del_proyecto();
            // Los datos (chats, ajustes) viven dentro de la propia carpeta: se mueven con ella.
            let datos = match &proyecto {
                Some(p) => p.join("datos_escritorio"),
                None => app.path().app_data_dir()?,
            };
            ventana(&h, "main", WebviewUrl::App("index.html".into()), datos).build()?;
            match proyecto {
                Some(p) => arrancar(h, p),
                None => mostrar(&h, "Deja este programa dentro de la carpeta de Mar de Vidrio."),
            }
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("no se pudo abrir la ventana");
    app.run(|_, e| {
        if let RunEvent::Exit = e {
            apagar();
        }
    });
}
