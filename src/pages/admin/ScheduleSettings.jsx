import { useState, useEffect } from "react";
import { Clock, Save, RotateCcw, Copy, Loader2, Info } from "lucide-react";
import toast from "react-hot-toast";
import {
  getStoreSchedule,
  updateStoreSchedule,
  DEFAULT_STORE_SCHEDULE,
} from "../../services/settingsService";
import PageContainer from "../../components/layout/PageContainer";

export default function ScheduleSettings() {
  const [schedule, setSchedule] = useState(() =>
    DEFAULT_STORE_SCHEDULE.map((item) => ({ ...item }))
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getStoreSchedule()
      .then((data) => {
        if (!active) return;
        setSchedule(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleHoursChange(dayIndex, value) {
    setSchedule((prev) =>
      prev.map((item) =>
        item.dayIndex === dayIndex ? { ...item, hours: value } : item
      )
    );
  }

  function handleToggleClosed(dayIndex) {
    setSchedule((prev) =>
      prev.map((item) => {
        if (item.dayIndex !== dayIndex) return item;
        const nextClosed = !item.isClosed;
        const defaultDay = DEFAULT_STORE_SCHEDULE.find(
          (d) => d.dayIndex === dayIndex
        );
        return {
          ...item,
          isClosed: nextClosed,
          hours: nextClosed
            ? "Cerrado"
            : item.hours && item.hours !== "Cerrado"
            ? item.hours
            : defaultDay?.hours && !defaultDay.isClosed
            ? defaultDay.hours
            : "07:30 – 17:00",
        };
      })
    );
  }

  function handleCopyMondayToWeekdays() {
    const monday = schedule.find((item) => item.dayIndex === 1);
    if (!monday) return;

    setSchedule((prev) =>
      prev.map((item) => {
        if (item.dayIndex === 0) return item; // No sobreescribir Domingo automáticamente
        return {
          ...item,
          isClosed: monday.isClosed,
          hours: monday.isClosed ? "Cerrado" : monday.hours,
        };
      })
    );
    toast.success("Horario de Lunes aplicado de Lunes a Sábado.");
  }

  function handleResetDefault() {
    setSchedule(DEFAULT_STORE_SCHEDULE.map((item) => ({ ...item })));
    toast.success("Horarios restablecidos a los valores por defecto. Presioná Guardar para aplicar.");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const invalidDay = schedule.find(
      (item) => !item.isClosed && !item.hours.trim()
    );
    if (invalidDay) {
      toast.error(`Ingresá un horario válido para ${invalidDay.day} o marcalo como Cerrado.`);
      return;
    }

    setSaving(true);
    try {
      const saved = await updateStoreSchedule(schedule);
      setSchedule(saved);
      toast.success("Horarios de atención guardados correctamente.");
    } catch (err) {
      console.error("[ScheduleSettings] Error al guardar horarios:", err);
      toast.error("No se pudieron guardar los horarios.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageContainer
      title="Horarios de Atención"
      description="Configurá los horarios de la tienda física visibles en el pie de página y la sección Local"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-start gap-3 rounded-xl border border-[#B88B35]/30 bg-[#FCF9F2] p-4 text-sm text-[#6E4F15]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8F6820]" />
          <p className="text-xs sm:text-sm">
            Los cambios guardados aquí se reflejan automáticamente en el modal{" "}
            <strong>Horarios de Atención</strong> del pie de página y en la página{" "}
            <strong>Local</strong> de la tienda.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm"
        >
          {/* Cabecera */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FCF9F2] text-[#8F6820] ring-1 ring-[#B88B35]/30">
                <Clock className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-gray-900 sm:text-base">
                  Casa Karem • Tienda Física
                </h2>
                <p className="text-xs text-gray-500">
                  Editá el texto del horario o activá/desactivá cada día
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyMondayToWeekdays}
              disabled={loading || saving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:border-[#B88B35] hover:bg-[#FCF9F2] disabled:opacity-50 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5 text-[#8F6820]" />
              Copiar Lunes a Lun–Sáb
            </button>
          </div>

          {/* Filas de días */}
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-xl bg-gray-100" />
              ))}
            </div>
          ) : (
            <div className="divide-y divide-gray-100 px-5 py-2 sm:px-6">
              {schedule.map((item) => (
                <div
                  key={item.day}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center justify-between sm:w-44">
                    <span className="text-sm font-bold text-gray-800">
                      {item.day}
                    </span>

                    {/* Toggle Abierto / Cerrado en móvil */}
                    <label className="flex items-center gap-2 sm:hidden cursor-pointer">
                      <span
                        className={`text-xs font-semibold ${
                          item.isClosed ? "text-red-600" : "text-emerald-700"
                        }`}
                      >
                        {item.isClosed ? "Cerrado" : "Abierto"}
                      </span>
                      <input
                        type="checkbox"
                        checked={!item.isClosed}
                        onChange={() => handleToggleClosed(item.dayIndex)}
                        className="sr-only peer"
                      />
                      <div className="relative h-5 w-9 rounded-full bg-gray-200 peer-checked:bg-emerald-600 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                    </label>
                  </div>

                  <div className="flex flex-1 items-center gap-3 sm:justify-end">
                    <input
                      type="text"
                      value={item.isClosed ? "Cerrado" : item.hours}
                      disabled={item.isClosed || saving}
                      onChange={(e) =>
                        handleHoursChange(item.dayIndex, e.target.value)
                      }
                      placeholder="Ej: 07:30 – 17:00"
                      className={`w-full sm:max-w-xs rounded-lg border px-3.5 py-2 text-sm font-medium outline-none transition-colors ${
                        item.isClosed
                          ? "cursor-not-allowed border-red-200 bg-red-50/50 text-red-600 font-bold"
                          : "border-gray-200 bg-white text-gray-800 focus:border-[#B88B35] focus:ring-2 focus:ring-[#B88B35]/20"
                      }`}
                    />

                    {/* Toggle Abierto / Cerrado en desktop */}
                    <label className="hidden sm:flex items-center gap-2 min-w-[110px] justify-end cursor-pointer">
                      <span
                        className={`text-xs font-semibold ${
                          item.isClosed ? "text-red-600" : "text-emerald-700"
                        }`}
                      >
                        {item.isClosed ? "Cerrado" : "Abierto"}
                      </span>
                      <input
                        type="checkbox"
                        checked={!item.isClosed}
                        onChange={() => handleToggleClosed(item.dayIndex)}
                        className="sr-only peer"
                      />
                      <div className="relative h-5 w-9 rounded-full bg-gray-200 peer-checked:bg-emerald-600 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4" />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Footer acciones */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 bg-gray-50/60 px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={handleResetDefault}
              disabled={loading || saving}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar por defecto
            </button>

            <button
              type="submit"
              disabled={loading || saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8C6010] via-[#B88B35] to-[#8C6010] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:brightness-105 disabled:opacity-60 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Guardar Horarios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}
