import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { addCode } from "../utils/storage";

export function NewTrackingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [codigo, setCodigo] = useState("");
  const [title, setTitle] = useState("");
  const [errors, setErrors] = useState<{ codigo?: string }>({});

  function validate(): boolean {
    const trimmed = codigo.trim();
    if (!trimmed) {
      setErrors({ codigo: "O código é obrigatório." });
      return false;
    }
    if (trimmed.length < 8) {
      setErrors({ codigo: "O código deve ter no mínimo 8 caracteres." });
      return false;
    }
    setErrors({});
    return true;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    const normalizedCodigo = codigo.trim().toUpperCase();

    addCode({
      codigo: normalizedCodigo,
      title: title.trim() || undefined,
      createdAt: new Date().toISOString(),
    });

    // Trigger a fresh fetch for this new code
    queryClient.invalidateQueries({ queryKey: ["tracking", normalizedCodigo] });

    navigate("/");
  }

  return (
    <Layout>
      <div className="max-w-lg mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-8">
          <h1 className="text-xl font-bold text-gray-900 mb-1">
            Adicionar rastreio
          </h1>
          <p className="text-sm text-gray-500 mb-6">
            Informe o código de rastreio para monitorar sua encomenda.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Código */}
            <div>
              <label
                htmlFor="codigo"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Código de rastreio <span className="text-red-500">*</span>
              </label>
              <input
                id="codigo"
                type="text"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                placeholder="Ex: DG987654321BR"
                className={`w-full font-mono border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 transition ${
                  errors.codigo
                    ? "border-red-400 bg-red-50"
                    : "border-gray-200 bg-white"
                }`}
              />
              {errors.codigo && (
                <p className="mt-1.5 text-xs text-red-600">{errors.codigo}</p>
              )}
            </div>

            {/* Título (opcional) */}
            <div>
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Título{" "}
                <span className="text-gray-400 font-normal">(opcional)</span>
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Teclado mecânico"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm font-medium py-2.5 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2.5 rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" />
                Salvar
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
