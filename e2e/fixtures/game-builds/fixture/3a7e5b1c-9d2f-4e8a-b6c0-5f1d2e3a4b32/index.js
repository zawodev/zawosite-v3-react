// instantiateStreaming refuses anything but application/wasm, so loading at all proves the headers are right
WebAssembly.instantiateStreaming(fetch('index.wasm')).then(
    () => {
        document.body.textContent = 'Fixture Game Build loaded';
    },
    (error) => {
        document.body.textContent = `Fixture Game Build failed: ${error}`;
    },
);
