import { NextRequest, NextResponse } from 'next/server';
import { MercadoPagoConfig, Preference } from 'mercadopago';

const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { pedidoId, items, total } = body;

    if (!pedidoId || !items || !total) {
      return NextResponse.json({ error: 'Faltan datos del pedido' }, { status: 400 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    // auto_return solo funciona con URL pública (no localhost)
    const esLocalhost = appUrl.includes('localhost') || appUrl.includes('127.0.0.1');

    const preference = new Preference(client);
    const result = await preference.create({
      body: {
        items: items.map((item: any) => ({
          id: String(item.id),
          title: item.nombre,
          quantity: item.cantidad,
          unit_price: item.precio,
          currency_id: 'ARS',
        })),
        back_urls: {
          success: `${appUrl}/pedido/${pedidoId}?pago=exitoso`,
          failure: `${appUrl}/pedido/${pedidoId}?pago=fallido`,
          pending: `${appUrl}/pedido/${pedidoId}?pago=pendiente`,
        },
        // Solo agregamos auto_return si NO es localhost
        ...(esLocalhost ? {} : { auto_return: 'approved' }),
        external_reference: String(pedidoId),
        notification_url: `${appUrl}/api/mercadopago/webhook`,
      },
    });

    return NextResponse.json({
      init_point: result.init_point,
    });
  } catch (error: any) {
    console.error('Error MercadoPago:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}