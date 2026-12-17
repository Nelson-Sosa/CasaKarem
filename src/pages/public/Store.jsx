import { MapPin, Clock, Phone, Star, Navigation, Camera } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParaguayFlag } from "../../components/ui/CountryFlags";
import { getStoreSchedule, DEFAULT_STORE_SCHEDULE } from "../../services/settingsService";

/** WhatsApp oficial icon */
const WhatsAppIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

// Fotos reales del local
const STORE_IMAGES = [
  {
    id: 1,
    url: "/local.jpeg",
    alt: "Local Casa Karem - Vista exterior",
    category: "exterior"
  },
  {
    id: 2,
    url: "/local2.jpeg",
    alt: "Local Casa Karem - Vista interior",
    category: "interior"
  }
];

const STORE_INFO = {
  address: "Casa Karem, Av. San Roque (casi Av. Acceso Sur), Circuito Comercial de Encarnación — entre Shopping Osito y Shopping AYA.",
  googleMapsUrl: "https://maps.app.goo.gl/qqbrJB2oc4VyuTdN6",
  coordinates: { lat: -27.3613567, lng: -55.8521902 },
  phone: "+595 987 158146",
  whatsapp: "595987158146",
  description: "Desde 1992, acercándote lo mejor en electrónica y perfumería, con calidad, confianza y atención cercana. ¡Gracias por ser parte de nuestra historia!",
  services: [
    "Productos 100% originales con garantía",
    "Atención personalizada",
    "Venta mayorista y minorista",
    "Envíos a todo Paraguay",
    "Amplio catálogo de electrónica y perfumería"
  ]
};

export default function Store() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [storeSchedule, setStoreSchedule] = useState(DEFAULT_STORE_SCHEDULE);

  const todayIndex = new Date().getDay();

  useEffect(() => {
    let active = true;
    getStoreSchedule()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setStoreSchedule(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-[#FCF9F2]">
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#8A641E] via-[#B88B35] to-[#C9A048] text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('/pattern-gold.svg')] bg-repeat opacity-20" />
        </div>
        
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 backdrop-blur-sm">
                <Star className="h-5 w-5 fill-yellow-300 text-yellow-300" />
                <span className="text-sm font-bold uppercase tracking-wider">Desde 1992</span>
                <Star className="h-5 w-5 fill-yellow-300 text-yellow-300" />
              </div>
              
              <h1 className="text-3xl font-black uppercase tracking-tight sm:text-4xl lg:text-5xl">
                Nuestro Local
              </h1>
              
              <p className="mt-2 max-w-2xl text-base sm:text-lg text-white/90 font-medium">
                {STORE_INFO.description}
              </p>
              
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={STORE_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#8A641E] shadow-lg transition-all hover:scale-105 hover:shadow-xl"
                >
                  <Navigation className="h-5 w-5" />
                  <span>Cómo llegar</span>
                </a>
                
                <a
                  href={`https://wa.me/${STORE_INFO.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
                >
                  <WhatsAppIcon size={20} />
                  <span>Contactar</span>
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        
        {/* Gallery Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 lg:mb-16"
        >
          <div className="mb-6 flex items-center gap-3">
            <Camera className="h-6 w-6 text-[#B88B35]" />
            <h2 className="text-2xl font-black uppercase tracking-tight text-gray-900 sm:text-3xl">
              Galería de Fotos
            </h2>
          </div>
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {STORE_IMAGES.map((image, index) => (
              <motion.div
                key={image.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="group relative aspect-[4/3] cursor-pointer overflow-hidden rounded-2xl bg-gray-200 shadow-md transition-all hover:shadow-xl"
                onClick={() => setSelectedImage(image)}
              >
                <img
                  src={image.url}
                  alt={image.alt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 transition-opacity group-hover:opacity-100">
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-sm font-semibold text-white">{image.alt}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Info Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          
          {/* Store Information */}
          <motion.section
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-[#B88B35]/30 bg-white p-6 shadow-lg sm:p-8"
          >
            <h2 className="mb-6 text-2xl font-black uppercase tracking-tight text-gray-900">
              Información
            </h2>
            
            <div className="space-y-6">
              {/* Address */}
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FCF9F2] text-[#B88B35]">
                  <MapPin className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="mb-1 text-sm font-bold uppercase tracking-wide text-[#9C7428]">
                    Dirección
                  </h3>
                  <p className="text-gray-700">{STORE_INFO.address}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <ParaguayFlag className="h-4 w-6 rounded ring-1 ring-black/15" />
                    <span className="text-sm text-gray-500">Encarnación, Paraguay</span>
                  </div>
                </div>
              </div>
              
              {/* Phone */}
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FCF9F2] text-[#B88B35]">
                  <Phone className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="mb-1 text-sm font-bold uppercase tracking-wide text-[#9C7428]">
                    Teléfono
                  </h3>
                  <a
                    href={`tel:${STORE_INFO.phone}`}
                    className="text-gray-700 hover:text-[#B88B35] hover:underline"
                  >
                    {STORE_INFO.phone}
                  </a>
                </div>
              </div>
              
              {/* WhatsApp */}
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#25D366]/10 text-[#25D366]">
                  <WhatsAppIcon size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="mb-1 text-sm font-bold uppercase tracking-wide text-[#9C7428]">
                    WhatsApp
                  </h3>
                  <a
                    href={`https://wa.me/${STORE_INFO.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-gray-700 hover:text-[#25D366] hover:underline"
                  >
                    <span>Enviar mensaje</span>
                    <span className="text-sm text-gray-500">{STORE_INFO.phone}</span>
                  </a>
                </div>
              </div>
              
              {/* Services */}
              <div className="mt-8 rounded-xl border border-[#B88B35]/20 bg-[#FCF9F2]/50 p-4">
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#9C7428]">
                  Nuestros servicios
                </h3>
                <ul className="space-y-2">
                  {STORE_INFO.services.map((service, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                      <Star className="mt-0.5 h-4 w-4 shrink-0 fill-[#B88B35] text-[#B88B35]" />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.section>

          {/* Schedule */}
          <motion.section
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-[#B88B35]/30 bg-white p-6 shadow-lg sm:p-8"
          >
            <div className="mb-6 flex items-center gap-3">
              <Clock className="h-6 w-6 text-[#B88B35]" />
              <h2 className="text-2xl font-black uppercase tracking-tight text-gray-900">
                Horarios
              </h2>
            </div>
            
            <div className="space-y-3">
              {storeSchedule.map((schedule, index) => {
                const isToday = index === (todayIndex === 0 ? 6 : todayIndex - 1);
                return (
                  <div
                    key={schedule.day}
                    className={`flex items-center justify-between rounded-xl border p-3 transition-all ${
                      isToday
                        ? "border-[#B88B35] bg-[#FCF9F2] shadow-sm"
                        : "border-gray-200 bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {isToday && (
                        <div className="h-2 w-2 animate-pulse rounded-full bg-[#B88B35]" />
                      )}
                      <span
                        className={`font-semibold ${
                          isToday ? "text-[#8A641E]" : "text-gray-700"
                        }`}
                      >
                        {schedule.day}
                      </span>
                      {isToday && (
                        <span className="ml-1 rounded-full bg-[#B88B35] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          Hoy
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-medium ${
                        schedule.isClosed
                          ? "text-red-600"
                          : isToday
                          ? "text-[#8A641E]"
                          : "text-gray-600"
                      }`}
                    >
                      {schedule.hours}
                    </span>
                  </div>
                );
              })}
            </div>
            
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-800">
                <span className="font-bold">Nota:</span> Los horarios pueden variar en fechas especiales o feriados.
              </p>
            </div>
          </motion.section>
        </div>

        {/* Map Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-12 lg:mt-16"
        >
          <div className="mb-6 flex items-center gap-3">
            <MapPin className="h-6 w-6 text-[#B88B35]" />
            <h2 className="text-2xl font-black uppercase tracking-tight text-gray-900 sm:text-3xl">
              Ubicación
            </h2>
          </div>
          
          <div className="overflow-hidden rounded-2xl border border-[#B88B35]/30 shadow-xl">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3540.6835795027!2d-55.85219!3d-27.3613567!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9457bff2133d3ceb%3A0x83e973b64513c95!2sCasa%20Karem!5e0!3m2!1ses-419!2spy!4v1734479000000!5m2!1ses-419!2spy"
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Ubicación de Casa Karem en Google Maps"
              className="grayscale-[20%]"
            />
          </div>
          
          <div className="mt-4 flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-gray-600">
              <MapPin className="mr-1 inline h-4 w-4 text-[#E30613]" />
              {STORE_INFO.address}
            </p>
            <a
              href={STORE_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#E30613] px-4 py-2 text-sm font-bold text-white shadow-md transition-all hover:bg-[#C00512] hover:shadow-lg"
            >
              <Navigation className="h-4 w-4" />
              <span>Abrir en Google Maps</span>
            </a>
          </div>
        </motion.section>
      </div>

      {/* Lightbox Modal for Images */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="relative max-h-[90vh] max-w-5xl"
            >
              <img
                src={selectedImage.url}
                alt={selectedImage.alt}
                className="max-h-[90vh] w-auto rounded-lg shadow-2xl"
              />
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute -right-4 -top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-gray-900 shadow-lg hover:bg-gray-100"
              >
                ✕
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
