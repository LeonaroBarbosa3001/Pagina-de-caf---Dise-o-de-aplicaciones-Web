const { test, expect } = require('@playwright/test');
const path = require('path');
const { pathToFileURL } = require('url');

const PAGINA = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
const OCULTO = /d-none/;

test.beforeEach(async ({ page }) => {
    // Sin internet: las pruebas no dependen de CDN ni de imágenes externas
    await page.route(/^https?:/, ruta => ruta.abort());
    // Reloj fijo para que las fechas den siempre el mismo resultado
    await page.clock.install({ time: new Date('2026-12-07T20:00:00-05:00') });
    await page.goto(PAGINA);
});

const fila = (page, precio) => page.locator(`tr[data-price="${precio}"]`);

test.describe('Orden de compra', () => {
    test('suma cantidades y calcula los totales', async ({ page }) => {
        await fila(page, 6000).locator('.plus-btn').click();
        await fila(page, 6000).locator('.plus-btn').click();
        await fila(page, 18000).locator('.plus-btn').click();

        await expect(fila(page, 6000).locator('.quantity-val')).toHaveText('2');
        await expect(fila(page, 6000).locator('.row-total')).toHaveText('$ 12.000');
        await expect(page.locator('#grandTotal')).toHaveText('$ 30.000');
    });

    test('la cantidad no baja de cero', async ({ page }) => {
        await fila(page, 8000).locator('.minus-btn').click();

        await expect(fila(page, 8000).locator('.quantity-val')).toHaveText('0');
        await expect(page.locator('#grandTotal')).toHaveText('$ 0');
    });

    test('vaciar orden reinicia todo', async ({ page }) => {
        await fila(page, 8000).locator('.plus-btn').click();
        await page.locator('#btnClearOrder').click();

        await expect(fila(page, 8000).locator('.quantity-val')).toHaveText('0');
        await expect(page.locator('#grandTotal')).toHaveText('$ 0');
    });

    test('no permite confirmar una orden vacía', async ({ page }) => {
        let mensaje = '';
        page.on('dialog', async dialogo => {
            mensaje = dialogo.message();
            await dialogo.accept();
        });
        await page.locator('#btnConfirmOrder').click();

        expect(mensaje).toContain('al menos un producto');
        await expect(page.locator('#orderAlert')).toHaveClass(OCULTO);
    });

    test('el aviso de éxito se oculta a los 5 segundos', async ({ page }) => {
        await fila(page, 6000).locator('.plus-btn').click();
        await page.locator('#btnConfirmOrder').click();
        await expect(page.locator('#orderAlert')).not.toHaveClass(OCULTO);

        await page.clock.runFor(5000);
        await expect(page.locator('#orderAlert')).toHaveClass(OCULTO);
    });
});

test.describe('Reservas', () => {
    test('no deja elegir fechas pasadas', async ({ page }) => {
        await expect(page.locator('#reserveDate')).toHaveAttribute('min', '2026-12-07');
    });

    test('muestra la confirmación y limpia el formulario', async ({ page }) => {
        await page.fill('#clientName', 'Ana Pérez');
        await page.fill('#reserveDate', '2026-12-10');
        await page.fill('#reserveTime', '15:30');
        await page.selectOption('#guestCount', '2 personas');
        await page.locator('#reservationForm button[type="submit"]').click();

        await expect(page.locator('#confirmationMessage')).not.toHaveClass(OCULTO);
        await expect(page.locator('#confName')).toHaveText('Ana Pérez');
        await expect(page.locator('#confDate')).toHaveText('2026-12-10');
        await expect(page.locator('#confTime')).toHaveText('15:30');
        await expect(page.locator('#confGuests')).toHaveText('2 personas');
        await expect(page.locator('#clientName')).toHaveValue('');
    });

    test('no confirma si faltan datos', async ({ page }) => {
        await page.locator('#reservationForm button[type="submit"]').click();

        await expect(page.locator('#confirmationMessage')).toHaveClass(OCULTO);
    });
});
