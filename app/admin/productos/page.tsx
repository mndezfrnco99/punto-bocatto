'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit2, Trash2, X, Check, Eye, EyeOff, Truck } from 'lucide-react';

type Producto = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  categoria: string;
  imagen: string | null;
  disponible: boolean;
  permite_takeaway: boolean;
  permite_delivery: boolean;
};

const CATEGORIAS = ['Cafetería', 'Pastelería', 'Tragos'];

export default function AdminProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<Producto | null>(null);
  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    categoria: 'Cafetería',
    imagen: '',
    disponible: true,
    permite_takeaway: true,
    permite_delivery: true,
  });
  const [guardando, setGuardando] = useState(false);
  const [eliminandoId, setEliminandoId] = useState<number | null>(null);

  // NUEVO: costo de envío editable
  const [costoEnvio, setCostoEnvio] = useState<number>(2500);
  const [guardandoCosto, setGuardandoCosto] = useState(false);

  const cargarProductos = async () => {
    setCargando(true);
    const { data, error } = await supabase
      .from('productos')
      .select('*')
      .order('id');
    if (error) console.error(error);
    else setProductos(data || []);
    setCargando(false);
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  // NUEVO: cargar costo de envío desde configuracion
  useEffect(() => {
    const cargarCosto = async () => {
      const { data } = await supabase
        .from('configuracion')
        .select('valor')
        .eq('clave', 'costo_envio')
        .single();
      if (data?.valor) {
        const n = Number(data.valor);
        if (!isNaN(n)) setCostoEnvio(n);
      }
    };
    cargarCosto();
  }, []);

  // NUEVO: guardar costo de envío
  const guardarCostoEnvio = async () => {
    setGuardandoCosto(true);
    const { error } = await supabase
      .from('configuracion')
      .update({ valor: String(costoEnvio), updated_at: new Date().toISOString() })
      .eq('clave', 'costo_envio');
    setGuardandoCosto(false);
    if (error) {
      console.error(error);
      alert('Error al guardar el costo de envío: ' + error.message);
    } else {
      alert('Costo de envío actualizado.');
    }
  };

  const abrirModalNuevo = () => {
    setEditando(null);
    setForm({
      nombre: '',
      descripcion: '',
      precio: '',
      categoria: 'Cafetería',
      imagen: '',
      disponible: true,
      permite_takeaway: true,
      permite_delivery: true,
    });
    setModalAbierto(true);
  };

  const abrirModalEditar = (p: Producto) => {
    setEditando(p);
    setForm({
      nombre: p.nombre,
      descripcion: p.descripcion || '',
      precio: String(p.precio),
      categoria: p.categoria,
      imagen: p.imagen || '',
      disponible: p.disponible,
      permite_takeaway: p.permite_takeaway,
      permite_delivery: p.permite_delivery ?? true,
    });
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setEditando(null);
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guardando) return;

    const precioNum = parseFloat(form.precio);
    if (!form.nombre.trim() || isNaN(precioNum) || precioNum <= 0) {
      alert('Completá nombre y precio válido.');
      return;
    }

    setGuardando(true);

    const payload = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null,
      precio: precioNum,
      categoria: form.categoria,
      imagen: form.imagen.trim() || null,
      disponible: form.disponible,
      permite_takeaway: form.permite_takeaway,
      permite_delivery: form.permite_delivery,
    };

    let error;
    if (editando) {
      const res = await supabase
        .from('productos')
        .update(payload)
        .eq('id', editando.id);
      error = res.error;
    } else {
      const res = await supabase.from('productos').insert(payload);
      error = res.error;
    }

    setGuardando(false);

    if (error) {
      console.error(error);
      alert('Error al guardar: ' + error.message);
      return;
    }

    cerrarModal();
    cargarProductos();
  };

  const handleEliminar = async (id: number) => {
    if (!confirm('¿Seguro querés eliminar este producto?')) return;
    setEliminandoId(id);
    const { error } = await supabase.from('productos').delete().eq('id', id);
    if (error) {
      console.error(error);
      alert('Error al eliminar: ' + error.message);
    } else {
      cargarProductos();
    }
    setEliminandoId(null);
  };

  const toggleDisponible = async (p: Producto) => {
    const { error } = await supabase
      .from('productos')
      .update({ disponible: !p.disponible })
      .eq('id', p.id);
    if (error) {
      console.error(error);
      alert('Error: ' + error.message);
    } else {
      cargarProductos();
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#4A5D23]">
          Productos ({productos.length})
        </h2>
        <button
          onClick={abrirModalNuevo}
          className="bg-[#4A5D23] text-white px-4 md:px-5 py-2 rounded-full font-bold text-sm md:text-base hover:bg-[#3a4a1b] transition-colors flex items-center gap-2"
        >
          <Plus size={18} /> Nuevo Producto
        </button>
      </div>

      {/* NUEVO: Configuración de envío */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="font-bold text-[#4A5D23] flex items-center gap-1">
              <Truck size={16} /> Costo de envío (Delivery)
            </p>
            <p className="text-xs text-gray-500">
              Se suma al total de los pedidos de Delivery.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-500">$</span>
            <input
              type="number"
              min={0}
              value={costoEnvio}
              onChange={(e) => setCostoEnvio(Number(e.target.value))}
              className="w-28 p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
            />
            <button
              onClick={guardarCostoEnvio}
              disabled={guardandoCosto}
              className="bg-[#4A5D23] text-white px-4 py-2 rounded-full font-bold text-sm hover:bg-[#3a4a1b] transition-colors disabled:opacity-50"
            >
              {guardandoCosto ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>
      </div>

      {cargando ? (
        <p className="text-center text-gray-500 py-12">Cargando...</p>
      ) : productos.length === 0 ? (
        <p className="text-center text-gray-500 py-12">
          No hay productos cargados.
        </p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#FDF6E3] border-b border-gray-200">
                <tr className="text-left text-sm text-gray-700">
                  <th className="p-3">ID</th>
                  <th className="p-3">Nombre</th>
                  <th className="p-3">Categoría</th>
                  <th className="p-3">Precio</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3">Take Away</th>
                  <th className="p-3">Delivery</th>
                  <th className="p-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                  >
                    <td className="p-3 text-sm text-gray-500">{p.id}</td>
                    <td className="p-3">
                      <p className="font-bold text-[#1a1a1a]">{p.nombre}</p>
                      <p className="text-xs text-gray-500 truncate max-w-xs">
                        {p.descripcion}
                      </p>
                    </td>
                    <td className="p-3 text-sm text-gray-700">{p.categoria}</td>
                    <td className="p-3 font-bold text-[#4A5D23]">
                      ${p.precio}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => toggleDisponible(p)}
                        className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full transition-colors ${
                          p.disponible
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {p.disponible ? (
                          <>
                            <Eye size={12} /> Disponible
                          </>
                        ) : (
                          <>
                            <EyeOff size={12} /> Oculto
                          </>
                        )}
                      </button>
                    </td>
                    <td className="p-3">
                      {p.permite_takeaway ? (
                        <span className="text-xs font-bold px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                          Sí
                        </span>
                      ) : (
                        <span className="text-xs font-bold px-2 py-1 rounded-full bg-red-100 text-red-700">
                          No
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      {p.permite_delivery ? (
                        <span className="text-xs font-bold px-2 py-1 rounded-full bg-purple-100 text-purple-700">
                          Sí
                        </span>
                      ) : (
                        <span className="text-xs font-bold px-2 py-1 rounded-full bg-red-100 text-red-700">
                          No
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => abrirModalEditar(p)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleEliminar(p.id)}
                          disabled={eliminandoId === p.id}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-gray-100">
            {productos.map((p) => (
              <div key={p.id} className="p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-grow">
                    <p className="font-bold text-[#1a1a1a] text-base">
                      {p.nombre}
                    </p>
                    <p className="text-xs text-gray-500">{p.descripcion}</p>
                  </div>
                  <span className="text-base font-bold text-[#4A5D23] whitespace-nowrap">
                    ${p.precio}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="text-xs font-bold px-2 py-1 rounded-full bg-gray-100 text-gray-700">
                    {p.categoria}
                  </span>
                  <button
                    onClick={() => toggleDisponible(p)}
                    className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full transition-colors ${
                      p.disponible
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {p.disponible ? (
                      <>
                        <Eye size={12} /> Disponible
                      </>
                    ) : (
                      <>
                        <EyeOff size={12} /> Oculto
                      </>
                    )}
                  </button>
                  {p.permite_takeaway ? (
                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-blue-100 text-blue-700">
                      Take Away: Sí
                    </span>
                  ) : (
                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-red-100 text-red-700">
                      Take Away: No
                    </span>
                  )}
                  {p.permite_delivery ? (
                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-purple-100 text-purple-700">
                      Delivery: Sí
                    </span>
                  ) : (
                    <span className="text-xs font-bold px-2 py-1 rounded-full bg-red-100 text-red-700">
                      Delivery: No
                    </span>
                  )}
                </div>

                <div className="flex gap-2 justify-end pt-1">
                  <button
                    onClick={() => abrirModalEditar(p)}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm text-blue-600 bg-blue-50 rounded-lg"
                  >
                    <Edit2 size={14} /> Editar
                  </button>
                  <button
                    onClick={() => handleEliminar(p.id)}
                    disabled={eliminandoId === p.id}
                    className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 bg-red-50 rounded-lg disabled:opacity-50"
                  >
                    <Trash2 size={14} /> Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {modalAbierto && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={cerrarModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700"
            >
              <X size={24} />
            </button>
            <h3 className="text-2xl font-serif font-bold text-[#4A5D23] mb-4">
              {editando ? 'Editar Producto' : 'Nuevo Producto'}
            </h3>

            <form onSubmit={handleGuardar} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  Descripción
                </label>
                <textarea
                  value={form.descripcion}
                  onChange={(e) =>
                    setForm({ ...form, descripcion: e.target.value })
                  }
                  rows={2}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    Precio *
                  </label>
                  <input
                    type="number"
                    value={form.precio}
                    onChange={(e) =>
                      setForm({ ...form, precio: e.target.value })
                    }
                    className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                    required
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    Categoría
                  </label>
                  <select
                    value={form.categoria}
                    onChange={(e) =>
                      setForm({ ...form, categoria: e.target.value })
                    }
                    className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  >
                    {CATEGORIAS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  URL de la Imagen
                </label>
                <input
                  type="url"
                  value={form.imagen}
                  onChange={(e) => setForm({ ...form, imagen: e.target.value })}
                  className="w-full p-2 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  placeholder="https://..."
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.disponible}
                  onChange={(e) =>
                    setForm({ ...form, disponible: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#4A5D23]"
                />
                <span className="text-sm font-bold text-gray-700">
                  Disponible para la venta
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.permite_takeaway}
                  onChange={(e) =>
                    setForm({ ...form, permite_takeaway: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#4A5D23]"
                />
                <span className="text-sm font-bold text-gray-700">
                  Permitir Take Away
                </span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.permite_delivery}
                  onChange={(e) =>
                    setForm({ ...form, permite_delivery: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#4A5D23]"
                />
                <span className="text-sm font-bold text-gray-700">
                  Permitir Delivery
                </span>
              </label>

              <div className="flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={cerrarModal}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-full font-bold hover:bg-gray-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="flex-1 bg-[#4A5D23] text-white py-3 rounded-full font-bold hover:bg-[#3a4a1b] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {guardando ? (
                    'Guardando...'
                  ) : (
                    <>
                      <Check size={18} /> Guardar
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}