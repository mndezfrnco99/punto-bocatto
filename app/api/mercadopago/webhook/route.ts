import { NextRequest, NextResponse } from 'next/server';
import { MercadoPagoConfig, Payment } from 'mercadopago';
import { supabase } from '../../../lib/supabase';

const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // MercadoPago envía distintos tipos de notificación. Solo procesamos "payment".
    if (body.type !== 'payment') {
      return NextResponse.json({ ok: true });
    }

    const paymentId = body.data?.id;
    if (!paymentId) {
      return NextResponse.json({ ok: true });
    }

    // Consultar el pago para obtener el estado y el pedido asociado
    const payment = new Payment(client);
    const paymentData = await payment.get({ id: paymentId });

    const pedidoId = paymentData.external_reference;
    const estado = paymentData.status;

    if (!pedidoId) {
      return NextResponse.json({ ok: true });
    }

    if (estado === 'approved') {
      // Marcar el pedido como pagado
      const { error } = await supabase
        .from('pedidos')
        .update({ pagado: true })
        .eq('id', Number(pedidoId));

      if (error) {
        console.error('Error actualizando pedido:', error);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    console.error('Error webhook:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}