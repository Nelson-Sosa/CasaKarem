import BrandLogo from "../ui/BrandLogo";

export default function MaintenancePage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-b from-[#FAF8F5] via-white to-[#F6F1E9] px-6 py-12">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        {/* Logo oficial circular */}
        <div className="mb-5 h-28 w-28 sm:h-32 sm:w-32 select-none drop-shadow-xl">
          <img
            src="/logo-casa-karem-circulo.webp"
            alt="Casa Karem"
            className="h-full w-full object-contain pointer-events-none"
            draggable={false}
          />
        </div>

        {/* Marca tipográfica oficial */}
        <BrandLogo
          size="footer"
          noIcon
          noLink
          goldText
          staticLayout
        />

        {/* Divisor sutil */}
        <div className="my-6 h-[2px] w-20 rounded-full bg-gradient-to-r from-transparent via-[#C9A048] to-transparent" />

        {/* Mensaje de mantenimiento */}
        <p className="text-base sm:text-lg font-medium leading-relaxed text-gray-700">
          Estamos preparando nuestro nuevo catálogo. ¡Muy pronto estaremos online!
        </p>
      </div>
    </div>
  );
}
