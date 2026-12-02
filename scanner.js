
const startButton = document.getElementById("startButton");
const statusText = document.getElementById("status");
const resultBox = document.getElementById("result");

let scanner = null;
let scanned = false;

// Подключаем Telegram
const tg = window.Telegram?.WebApp;

if (tg) {
    tg.ready();
    tg.expand();
}

// Нажатие на кнопку запускает камеру
startButton.addEventListener("click", async () => {

    startButton.disabled = true;
    statusText.textContent = "Запрашиваем доступ к камере...";

    try {
        scanner = new Html5Qrcode("reader", {
            formatsToSupport: [
               Html5QrcodeSupportedFormats.EAN_8,
               Html5QrcodeSupportedFormats.EAN_13
            ],
        });

        await scanner.start(
            { facingMode: "environment" },
            {
                fps: 10,
                qrbox: {
                    width: 280,
                    height: 130
                }
            },
            onScanSuccess,
            () => {}
        );

        statusText.textContent = "Наведи камеру на штрих-код";

    } catch (error) {
        console.error(error);
        statusText.textContent =
            "Не удалось включить камеру. Проверь разрешения.";

        startButton.disabled = false;
    }
});

// Успешное распознавание
async function onScanSuccess(decodedText) {

    if (scanned) return;

    scanned = true;

    const barcode = decodedText.trim();

    statusText.textContent = "Штрих-код распознан! ❤️";

    resultBox.classList.remove("hidden");
    resultBox.textContent = "Считанный код: " + barcode;

    startButton.textContent = "Штрих-код считан";

    if (scanner) {
        try {
            await scanner.stop();
        } catch (error) {
            console.log(error);
        }
    }

    // Передаём результат Telegram-боту
    if (tg) {
        tg.sendData(barcode);
    }
}
