"use client";
import Cookies from "js-cookie";
import { convertPrice } from "@/utils/getExchangeRates";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import countries from "@/database/countries.json";
import { placeOrder, previewCheckoutVat } from "@/database/queries";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDomain } from "@/providers/useDomain";
import { getUiLanguage } from "@/utils/uiLanguage";

export default function CheckoutPage({
  products,
  subtotal,
  trackingId,
  currency,
  rates = { usd: 1.08, gbp: 0.86 },
}) {
  // Form state
  const savedCountry = Cookies.get("selectedCountry");
  const parsed = savedCountry ? JSON.parse(savedCountry) : null;
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    streetAddress: "",
    state: parsed?.name || "",
    city: "",
    zip: "",
    phone: "",
    sameAddress: false,
    paid: false,
    coupon: "",
    orderComment: "",
    agreeTerms: false,
    trackingId,
  });

  // Language state
  const lang = useDomain();
  const uiLang = getUiLanguage(lang);

  // Language mappings
  const textMap = {
    // Form labels
    firstName: {
      en: "First name",
      pt: "Nome",
      fr: "Prénom",
      es: "Nombre",
      he: "שם פרטי",
      de: "Vorname",
      it: "Nome",
    },
    lastName: {
      en: "Last Name",
      pt: "Sobrenome",
      fr: "Nom",
      es: "Apellido",
      he: "שם משפחה",
      de: "Nachname",
      it: "Cognome",
    },
    emailAddress: {
      en: "Email Address",
      pt: "Endereço de Email",
      fr: "Adresse Email",
      es: "Dirección de Email",
      he: "כתובת אימייל",
      de: "E-Mail-Adresse",
      it: "Indirizzo Email",
    },
    streetAddress: {
      en: "Street Address",
      pt: "Endereço",
      fr: "Adresse",
      es: "Dirección",
      he: "כתובת רחוב",
      de: "Straßenadresse",
      it: "Indirizzo",
    },
    countryState: {
      en: "Country/State",
      pt: "País/Estado",
      fr: "Pays/État",
      es: "País/Estado",
      he: "מדינה/אזור",
      de: "Land/Bundesland",
      it: "Paese/Provincia",
    },
    city: {
      en: "City",
      pt: "Cidade",
      fr: "Ville",
      es: "Ciudad",
      he: "עיר",
      de: "Stadt",
      it: "Città",
    },
    zipPostal: {
      en: "Zip/Postal Code",
      pt: "CEP/Código Postal",
      fr: "Code Postal",
      es: "Código Postal",
      he: "מיקוד",
      de: "Postleitzahl",
      it: "CAP/Codice Postale",
    },
    phoneNumber: {
      en: "Phone number",
      pt: "Número de Telefone",
      fr: "Numéro de Téléphone",
      es: "Número de Teléfono",
      he: "מספר טלפון",
      de: "Telefonnummer",
      it: "Numero di telefono",
    },

    // Section titles
    billingShipping: {
      en: "Billing / Shipping Address",
      pt: "Endereço de Cobrança / Envio",
      fr: "Adresse de Facturation / Livraison",
      es: "Dirección de Facturación / Envío",
      he: "כתובת חיוב / משלוח",
      de: "Rechnungs-/Lieferadresse",
      it: "Indirizzo di Fatturazione / Spedizione",
    },
    euVat: {
      en: "EU VAT Validation",
      pt: "Validação de VAT da UE",
      fr: "Validation de TVA UE",
      es: "Validación de IVA de la UE",
      he: "אימות מע\"מ אירופאי",
      de: "EU-MwSt.-Validierung",
      it: "Validazione IVA UE",
    },
    orderReview: {
      en: "Order Review",
      pt: "Revisão do Pedido",
      fr: "Révision de la Commande",
      es: "Revisión del Pedido",
      he: "סקירת הזמנה",
      de: "Bestellübersicht",
      it: "Riepilogo Ordine",
    },
    discountCodes: {
      en: "Discount Codes",
      pt: "Códigos de Desconto",
      fr: "Codes de Réduction",
      es: "Códigos de Descuento",
      he: "קודי הנחה",
      de: "Rabattcodes",
      it: "Codici Sconto",
    },
    billingSummary: {
      en: "Billing Summary",
      pt: "Resumo da Fatura",
      fr: "Résumé de la Facturation",
      es: "Resumen de Facturación",
      he: "סיכום חיוב",
      de: "Rechnungsübersicht",
      it: "Riepilogo Fatturazione",
    },

    // Placeholders
    vatPlaceholder: {
      en: "Enter EU VAT Number (e.g. DE123456789)",
      pt: "Insira o Número VAT da UE (ex: PT123456789)",
      fr: "Entrez le numéro de TVA UE (ex: FR123456789)",
      es: "Ingrese el número de IVA de la UE (ej: ES123456789)",
      he: "הזן מספר מע\"מ אירופאי (לדוג' DE123456789)",
      de: "EU-MwSt.-Nummer eingeben (z.B. DE123456789)",
      it: "Inserire il numero IVA UE (es. IT12345678901)",
    },
    couponPlaceholder: {
      en: "Enter your coupon code",
      pt: "Insira seu código de cupom",
      fr: "Entrez votre code de réduction",
      es: "Ingrese su código de cupón",
      he: "הזן את קוד הקופון שלך",
      de: "Gutscheincode eingeben",
      it: "Inserisci il codice coupon",
    },
    orderCommentPlaceholder: {
      en: "Order Comment",
      pt: "Comentário do Pedido",
      fr: "Commentaire de Commande",
      es: "Comentario del Pedido",
      he: "הערת הזמנה",
      de: "Bestellkommentar",
      it: "Commento all'Ordine",
    },
    selectCountry: {
      en: "-- Select Country/State --",
      pt: "-- Selecione País/Estado --",
      fr: "-- Sélectionner Pays/État --",
      es: "-- Seleccionar País/Estado --",
      he: "-- בחר מדינה/אזור --",
      de: "-- Land/Bundesland wählen --",
      it: "-- Seleziona Paese/Provincia --",
    },

    // Buttons
    validateVat: {
      en: "Validate VAT",
      pt: "Validar VAT",
      fr: "Valider TVA",
      es: "Validar IVA",
      he: "אמת מע\"מ",
      de: "MwSt. validieren",
      it: "Valida IVA",
    },
    validating: {
      en: "Validating...",
      pt: "Validando...",
      fr: "Validation...",
      es: "Validando...",
      he: "מאמת...",
      de: "Validierung...",
      it: "Validazione...",
    },
    apply: {
      en: "Apply",
      pt: "Aplicar",
      fr: "Appliquer",
      es: "Aplicar",
      he: "החל",
      de: "Anwenden",
      it: "Applica",
    },
    remove: {
      en: "Remove",
      pt: "Remover",
      fr: "Supprimer",
      es: "Eliminar",
      he: "הסר",
      de: "Entfernen",
      it: "Rimuovi",
    },
    checkout: {
      en: "Checkout",
      pt: "Finalizar Compra",
      fr: "Paiement",
      es: "Proceder al Pago",
      he: "לתשלום",
      de: "Zur Kasse",
      it: "Cassa",
    },
    processing: {
      en: "Processing...",
      pt: "Processando...",
      fr: "Traitement...",
      es: "Procesando...",
      he: "מעבד...",
      de: "Verarbeitung...",
      it: "Elaborazione...",
    },

    // Messages
    vatValidPt: {
      en: "✓ Portuguese VAT number recorded. It does not qualify for an exemption.",
      pt: "✓ Número VAT português registado. Não dá direito a isenção.",
      fr: "✓ Numéro de TVA portugais enregistré. Il ne donne pas droit à une exonération.",
      es: "✓ Número de IVA portugués registrado. No da derecho a exención.",
      he: "✓ מספר מע\"מ פורטוגלי נרשם. הוא לא מעניק פטור.",
      de: "✓ Portugiesische USt-IdNr. erfasst. Sie berechtigt nicht zur Steuerbefreiung.",
      it: "✓ Partita IVA portoghese registrata. Non dà diritto all'esenzione.",
    },
    vatDestinationPt: {
      en: "Delivery in Portugal. 23% VAT applies.",
      pt: "Entrega em Portugal. Aplica-se IVA de 23%.",
      fr: "Livraison au Portugal. TVA de 23 % applicable.",
      es: "Entrega en Portugal. Se aplica un 23% de IVA.",
      he: "משלוח לפורטוגל. חל מע\"מ של 23%.",
      de: "Lieferung nach Portugal. 23 % MwSt. fallen an.",
      it: "Consegna in Portogallo. Si applica l'IVA del 23%.",
    },
    vatValid: {
      en: "✓ Valid EU VAT number. Intra-community exemption applied (0%).",
      pt: "✓ Número VAT da UE válido. Isenção intracomunitária aplicada (0%).",
      fr: "✓ Numéro de TVA UE valide. Exonération intracommunautaire appliquée (0 %).",
      es: "✓ Número de IVA de la UE válido. Exención intracomunitaria aplicada (0%).",
      he: "✓ מספר מע\"מ אירופאי תקין. הוחל פטור תוך-קהילתי (0%).",
      de: "✓ Gültige EU-USt-IdNr. Innergemeinschaftliche Befreiung angewendet (0 %).",
      it: "✓ Partita IVA UE valida. Applicata l'esenzione intracomunitaria (0%).",
    },
    vatInvalid: {
      en: "✗ VAT number was not accepted. Destination VAT applies.",
      pt: "✗ Número VAT não aceite. Aplica-se o IVA do país de destino.",
      fr: "✗ Numéro de TVA non accepté. La TVA du pays de destination s'applique.",
      es: "✗ Número de IVA no aceptado. Se aplica el IVA del país de destino.",
      he: "✗ מספר המע\"מ לא התקבל. חל מע\"מ מדינת היעד.",
      de: "✗ USt-IdNr. nicht akzeptiert. Es gilt die MwSt. des Bestimmungslandes.",
      it: "✗ Partita IVA non accettata. Si applica l'IVA del paese di destinazione.",
    },
    vatError: {
      en: "VAT number could not be verified. No exemption was applied.",
      pt: "Não foi possível verificar o número VAT. Não foi aplicada isenção.",
      fr: "Le numéro de TVA n'a pas pu être vérifié. Aucune exonération n'a été appliquée.",
      es: "No se pudo verificar el número de IVA. No se aplicó exención.",
      he: "לא ניתן היה לאמת את מספר המע\"מ. לא הוחל פטור.",
      de: "Die USt-IdNr. konnte nicht geprüft werden. Es wurde keine Befreiung gewährt.",
      it: "Impossibile verificare la partita IVA. Nessuna esenzione applicata.",
    },
    countryRequired: {
      en: "Country is required",
      pt: "O país é obrigatório",
      fr: "Le pays est obligatoire",
      es: "El país es obligatorio",
      he: "יש לבחור מדינה",
      de: "Land ist erforderlich",
      it: "Il paese è obbligatorio",
    },
    vatShort: {
      en: "Enter VAT number starting with country code (e.g. DE123456789)",
      pt: "Insira número VAT começando com código do país (ex: PT123456789)",
      fr: "Entrez le numéro de TVA commençant par le code pays (ex: FR123456789)",
      es: "Ingrese el número de IVA comenzando con el código del país (ej: ES123456789)",
      he: "הזן מספר מע\"מ עם קוד מדינה (לדוג' DE123456789)",
      de: "MwSt.-Nummer mit Ländercode eingeben (z.B. DE123456789)",
      it: "Inserire il numero IVA con il codice paese (es. IT12345678901)",
    },
    couponApplied: {
      en: "Coupon Applied: ",
      pt: "Cupom Aplicado: ",
      fr: "Code Appliqué: ",
      es: "Cupón Aplicado: ",
      he: "קופון הוחל: ",
      de: "Gutschein angewendet: ",
      it: "Coupon applicato: ",
    },
    discount: {
      en: " discount",
      pt: " desconto",
      fr: " réduction",
      es: " descuento",
      he: " הנחה",
      de: " Rabatt",
      it: " sconto",
    },

    enterCoupon: {
      en: "Please enter a coupon code",
      pt: "Por favor, insira um código de cupom",
      fr: "Veuillez entrer un code de réduction",
      es: "Por favor, ingrese un código de cupón",
      he: "נא להזין קוד קופון",
      de: "Bitte Gutscheincode eingeben",
      it: "Inserisci un codice coupon",
    },
    invalidCoupon: {
      en: "Invalid or expired coupon code",
      pt: "Código de cupom inválido ou expirado",
      fr: "Code de réduction invalide ou expiré",
      es: "Código de cupón inválido o expirado",
      he: "קוד קופון לא תקין או פג תוקף",
      de: "Ungültiger oder abgelaufener Gutscheincode",
      it: "Codice coupon non valido o scaduto",
    },
    sameAddress: {
      en: "My billing and shipping address are the same",
      pt: "Meu endereço de cobrança e envio são os mesmos",
      fr: "Mon adresse de facturation et de livraison sont identiques",
      es: "Mi dirección de facturación y envío son las mismas",
      he: "כתובת החיוב והמשלוח שלי זהות",
      de: "Meine Rechnungs- und Lieferadresse sind identisch",
      it: "Il mio indirizzo di fatturazione e spedizione sono gli stessi",
    },
    agreeTerms: {
      en: "Please check to acknowledge our",
      pt: "Por favor, marque para reconhecer nosso",
      fr: "Veuillez cocher pour accepter nos",
      es: "Por favor, marque para aceptar nuestros",
      he: "סמן כדי לאשר את",
      de: "Bitte bestätigen Sie unsere",
      it: "Si prega di confermare le nostre",
    },
    privacyTerms: {
      en: "Privacy & Terms Policy",
      pt: "Política de Privacidade e Termos",
      fr: "Politique de Confidentialité et Conditions",
      es: "Política de Privacidad y Términos",
      he: "מדיניות הפרטיות ותנאי השימוש",
      de: "Datenschutz- & Nutzungsbedingungen",
      it: "Privacy e Termini di Servizio",
    },

    // Validation errors
    firstNameRequired: {
      en: "First name is required",
      pt: "Nome é obrigatório",
      fr: "Le prénom est requis",
      es: "El nombre es obligatorio",
      he: "שם פרטי הוא שדה חובה",
      de: "Vorname ist erforderlich",
      it: "Il nome è obbligatorio",
    },
    lastNameRequired: {
      en: "Last name is required",
      pt: "Sobrenome é obrigatório",
      fr: "Le nom est requis",
      es: "El apellido es obligatorio",
      he: "שם משפחה הוא שדה חובה",
      de: "Nachname ist erforderlich",
      it: "Il cognome è obbligatorio",
    },
    emailRequired: {
      en: "Email is required",
      pt: "Email é obrigatório",
      fr: "L'email est requis",
      es: "El email es obligatorio",
      he: "אימייל הוא שדה חובה",
      de: "E-Mail ist erforderlich",
      it: "L'email è obbligatoria",
    },
    invalidEmail: {
      en: "Invalid email format",
      pt: "Formato de email inválido",
      fr: "Format d'email invalide",
      es: "Formato de email inválido",
      he: "פורמט אימייל לא תקין",
      de: "Ungültiges E-Mail-Format",
      it: "Formato email non valido",
    },
    addressRequired: {
      en: "Address is required",
      pt: "Endereço é obrigatório",
      fr: "L'adresse est requise",
      es: "La dirección es obligatoria",
      he: "כתובת היא שדה חובה",
      de: "Adresse ist erforderlich",
      it: "L'indirizzo è obbligatorio",
    },
    cityRequired: {
      en: "City is required",
      pt: "Cidade é obrigatória",
      fr: "La ville est requise",
      es: "La ciudad es obligatoria",
      he: "עיר היא שדה חובה",
      de: "Stadt ist erforderlich",
      it: "La città è obbligatoria",
    },
    zipRequired: {
      en: "ZIP code is required",
      pt: "CEP é obrigatório",
      fr: "Le code postal est requis",
      es: "El código postal es obligatorio",
      he: "מיקוד הוא שדה חובה",
      de: "Postleitzahl ist erforderlich",
      it: "Il CAP è obbligatorio",
    },
    phoneRequired: {
      en: "Phone is required",
      pt: "Telefone é obrigatório",
      fr: "Le téléphone est requis",
      es: "El teléfono es obligatorio",
      he: "טלפון הוא שדה חובה",
      de: "Telefon ist erforderlich",
      it: "Il telefono è obbligatorio",
    },
    agreeTermsRequired: {
      en: "You must agree to the terms",
      pt: "Você deve concordar com os termos",
      fr: "Vous devez accepter les conditions",
      es: "Debe aceptar los términos",
      he: "עליך להסכים לתנאים",
      de: "Sie müssen den Bedingungen zustimmen",
      it: "Devi accettare i termini",
    },

    // Order summary
    subtotal: {
      en: "Subtotal",
      pt: "Subtotal",
      fr: "Sous-total",
      es: "Subtotal",
      he: "סכום ביניים",
      de: "Zwischensumme",
      it: "Subtotale",
    },

    shipping: {
      en: "Shipping",
      pt: "Envio",
      fr: "Livraison",
      es: "Envío",
      he: "משלוח",
      de: "Versand",
      it: "Spedizione",
    },
    tax: {
      en: "Tax",
      pt: "Imposto",
      fr: "Taxe",
      es: "Impuesto",
      he: "מס",
      de: "Steuer",
      it: "Tasse",
    },
    grandTotal: {
      en: "Grand Total",
      pt: "Total Geral",
      fr: "Total",
      es: "Total",
      he: "סה\"כ",
      de: "Gesamtbetrag",
      it: "Totale Generale",
    },
    qty: {
      en: "Qty",
      pt: "Qtd",
      fr: "Qté",
      es: "Cant",
      he: "כמות",
      de: "Menge",
      it: "Qtà",
    },
  };

  // Get localized text with English fallback
  const getText = (key) => textMap[key][uiLang] || textMap[key].en;

  // Get localized product name
  const getProductName = (product) => {
    const nameMap = {
      pt: product.namePt,
      fr: product.nameFr,
      es: product.nameEs,
      he: product.nameHe,
      de: product.nameDe,
    };
    return nameMap[lang] || product.name;
  };

  // Discount state
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");

  // VAT validation state. The server decides the rate; this only asks it to check a number.
  const [vat, setVat] = useState("");
  const [vatRequest, setVatRequest] = useState("");
  const [vatNonce, setVatNonce] = useState(0);
  const [quote, setQuote] = useState(null);
  const [quotedVatRequest, setQuotedVatRequest] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    const requested = vatRequest;

    async function loadQuote() {
      setQuoteLoading(true);
      const res = await previewCheckoutVat({
        trackingId,
        state: formData.state,
        couponCode: appliedCoupon?.code || "",
        vatNumber: requested,
      });
      if (!cancelled) {
        setQuote(res?.success ? res : null);
        setQuotedVatRequest(requested);
        setQuoteLoading(false);
      }
    }

    loadQuote();
    return () => {
      cancelled = true;
    };
  }, [trackingId, formData.state, appliedCoupon?.code, vatRequest, vatNonce]);

  const handleVatCheck = () => {
    if (vat.trim().length < 3) {
      alert(getText("vatShort"));
      return;
    }
    setQuoteLoading(true);
    setVatRequest(vat.trim());
    setVatNonce((current) => current + 1);
  };

  const vatQuote = quote?.vat;
  const quoteMatchesRequest = quotedVatRequest === vatRequest;
  const vatStatus = !vatRequest || !vatQuote || quoteLoading || !quoteMatchesRequest
    ? null
    : vatQuote.vies?.formatError
    ? { tone: "bad", text: getText("vatShort") }
    : vatQuote.vies?.unavailable
    ? { tone: "bad", text: getText("vatError") }
    : vatQuote.scheme === "intra_community_exempt"
    ? { tone: "good", text: getText("vatValid") }
    : vatQuote.scheme === "domestic"
    ? { tone: "warn", text: getText("vatDestinationPt") }
    : vatQuote.exemptionReason === "portuguese_vat"
    ? { tone: "warn", text: getText("vatValidPt") }
    : { tone: "bad", text: getText("vatInvalid") };

  const applyCoupon = () => {
    setCouponError("");
    if (!formData.coupon.trim()) {
      setCouponError(getText("enterCoupon"));
      return;
    }
    // Check if any product has a discount code that matches
    const validCoupon = products
      .flatMap((product) => product.discountCodes || [])
      .find(
        (coupon) =>
          coupon.code.toLowerCase() === formData.coupon.trim().toLowerCase() &&
          coupon.isActive
      );
    if (validCoupon) {
      setAppliedCoupon(validCoupon);
      setCouponError("");
    } else {
      setCouponError(getText("invalidCoupon"));
      setAppliedCoupon(null);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setFormData((prev) => ({ ...prev, coupon: "" }));
    setCouponError("");
  };

  const validateForm = () => {
    const newErrors = {};
    // Required fields validation
    if (!formData.firstName.trim())
      newErrors.firstName = getText("firstNameRequired");
    if (!formData.lastName.trim())
      newErrors.lastName = getText("lastNameRequired");
    if (!formData.email.trim()) {
      newErrors.email = getText("emailRequired");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = getText("invalidEmail");
    }
    if (!formData.streetAddress.trim())
      newErrors.streetAddress = getText("addressRequired");
    if (!formData.city.trim()) newErrors.city = getText("cityRequired");
    if (!formData.zip.trim()) newErrors.zip = getText("zipRequired");
    if (!formData.phone.trim()) newErrors.phone = getText("phoneRequired");
    if (!formData.state.trim()) newErrors.state = getText("countryRequired");
    if (!formData.agreeTerms)
      newErrors.agreeTerms = getText("agreeTermsRequired");
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    // Clear coupon error when typing in coupon field
    if (name === "coupon" && couponError) {
      setCouponError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isValid = validateForm();
    if (!isValid) {
      return;
    }
    setIsSubmitting(true);
    setSubmitError("");
    try {
    const payload = {
      ...formData,
      vatNumber: vatRequest,
      appliedCoupon: appliedCoupon ? appliedCoupon.code : null,
      cartItems: products.map((product) => ({
        id: product.id,
        name: getProductName(product),
        qty: product.quantity,
        price: product.price?.eur || 0,
        displayPrice: convertPrice(product.price?.eur, currency, rates),
        image: product.image,
      })),
    };
    const res = await placeOrder(payload);
    if (res.success == true) {
      router.push("/checkout/payment");
    } else {
      setSubmitError(res.error || "Order placement failed. Please try again.");
      setIsSubmitting(false);
    }
  } catch (err) {
    console.error("Submit error:", err);
    setSubmitError("Something went wrong. Please try again.");
    setIsSubmitting(false);
  }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white min-h-screen py-10 px-4 w-full max-w-[1440px] mx-auto"
    >
      <div className="mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Billing Address */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">
              {getText("billingShipping")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-[20px]">
              <div className="relative">
                <div className="absolute -top-3 left-3 px-2 bg-white">
                  <label className="text-sm font-medium text-gray-500">
                    {getText("firstName")}
                  </label>
                </div>
                <input
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  type="text"
                  className={`border rounded-lg p-2 w-full ${
                    errors.firstName ? "border-red-500" : ""
                  }`}
                />
                {errors.firstName && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.firstName}
                  </p>
                )}
              </div>
              <div className="relative">
                <div className="absolute -top-3 left-3 px-2 bg-white">
                  <label className="text-sm font-medium text-gray-500">
                    {getText("lastName")}
                  </label>
                </div>
                <input
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  type="text"
                  className={`border rounded-lg p-2 w-full ${
                    errors.lastName ? "border-red-500" : ""
                  }`}
                />
                {errors.lastName && (
                  <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-[20px]">
              <div className="relative">
                <div className="absolute -top-3 left-3 px-2 bg-white">
                  <label className="text-sm font-medium text-gray-500">
                    {getText("emailAddress")}
                  </label>
                </div>
                <input
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  type="email"
                  className={`border rounded-lg p-2 w-full ${
                    errors.email ? "border-red-500" : ""
                  }`}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>
              <div className="relative">
                <div className="absolute -top-3 left-3 px-2 bg-white">
                  <label className="text-sm font-medium text-gray-500">
                    {getText("streetAddress")}
                  </label>
                </div>
                <input
                  name="streetAddress"
                  value={formData.streetAddress}
                  onChange={handleChange}
                  type="text"
                  className={`border rounded-lg p-2 w-full ${
                    errors.streetAddress ? "border-red-500" : ""
                  }`}
                />
                {errors.streetAddress && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.streetAddress}
                  </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <div className="absolute -top-3 left-3 px-2 bg-white">
                  <label className="text-sm font-medium text-gray-500">
                    {getText("countryState")}
                  </label>
                </div>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className={`border rounded-lg p-2 w-full bg-white ${
                    errors.state ? "border-red-500" : ""
                  }`}
                >
                  <option value="">{getText("selectCountry")}</option>
                  {countries.map((country) => (
                    <option key={country.code} value={country.name}>
                      {country.name}
                    </option>
                  ))}
                </select>
                {errors.state && (
                  <p className="text-red-500 text-sm mt-1">{errors.state}</p>
                )}
              </div>
              <div className="relative">
                <div className="absolute -top-3 left-3 px-2 bg-white">
                  <label className="text-sm font-medium text-gray-500">
                    {getText("city")}
                  </label>
                </div>
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  type="text"
                  className={`border rounded-lg p-2 w-full ${
                    errors.city ? "border-red-500" : ""
                  }`}
                />
                {errors.city && (
                  <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                )}
              </div>
              <div className="relative">
                <div className="absolute -top-3 left-3 px-2 bg-white">
                  <label className="text-sm font-medium text-gray-500">
                    {getText("zipPostal")}
                  </label>
                </div>
                <input
                  name="zip"
                  value={formData.zip}
                  onChange={handleChange}
                  type="text"
                  className={`border rounded-lg p-2 w-full ${
                    errors.zip ? "border-red-500" : ""
                  }`}
                />
                {errors.zip && (
                  <p className="text-red-500 text-sm mt-1">{errors.zip}</p>
                )}
              </div>
              <div className="relative">
                <div className="absolute -top-3 left-3 px-2 bg-white">
                  <label className="text-sm font-medium text-gray-500">
                    {getText("phoneNumber")}
                  </label>
                </div>
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  type="tel"
                  className={`border rounded-lg p-2 w-full ${
                    errors.phone ? "border-red-500" : ""
                  }`}
                />
                {errors.phone && (
                  <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                )}
              </div>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <label className="flex items-center space-x-2">
              <input
                name="sameAddress"
                checked={formData.sameAddress}
                onChange={handleChange}
                type="checkbox"
                className="rounded"
              />
              <span>{getText("sameAddress")}</span>
            </label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 justify-center gap-4">
            {/* EU VAT Validation */}
            <div className="bg-white rounded-lg w-md shadow p-6">
              <h2 className="text-lg font-semibold mb-4">{getText("euVat")}</h2>
              <div className="flex flex-col space-y-3">
                <input
                  type="text"
                  placeholder={getText("vatPlaceholder")}
                  value={vat}
                  onChange={(e) => {
                    setVat(e.target.value);
                    setVatRequest("");
                  }}
                  className="w-full px-4 py-2 border rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleVatCheck}
                  disabled={quoteLoading}
                  className={`py-2 px-4 rounded-lg text-white ${
                    quoteLoading
                      ? "bg-gray-400"
                      : "bg-[#0eadef] hover:bg-[#0091cf]"
                  }`}
                >
                  {quoteLoading && vatRequest ? getText("validating") : getText("validateVat")}
                </button>
                {vatStatus && (
                  <div
                    className={`p-3 rounded-lg text-center ${
                      vatStatus.tone === "good"
                        ? "bg-green-100 text-green-800"
                        : vatStatus.tone === "warn"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {vatStatus.text}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        {/* Right Column */}
        <div className="space-y-6">
          {/* Order Review */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">
              {getText("orderReview")}
            </h2>
            {products.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between mb-4"
              >
                <div className="flex items-center space-x-3">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={getProductName(product)}
                      width={50}
                      height={50}
                      className="w-16 h-16 object-cover rounded"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                      <svg
                        className="w-6 h-6 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium">
                      {getProductName(product)}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span>
                        {getText("qty")}: {product.quantity}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="font-medium">
                  {currency === "euro" ? "€" : currency === "pound" ? "£" : "$"}
                  {convertPrice(product.price?.eur, currency, rates).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
          {/* Discount Codes */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">
              {getText("discountCodes")}
            </h2>
            {appliedCoupon ? (
              <div className="bg-green-50 p-3 rounded-lg mb-3">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-green-800">
                      {getText("couponApplied")}
                      {appliedCoupon.code}
                    </p>
                    <p className="text-sm text-green-600">
                      -{currency === "euro" ? "€" : currency === "pound" ? "£" : "$"}
                      {appliedCoupon.value}
                      {getText("discount")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    {getText("remove")}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex space-x-2">
                <input
                  name="coupon"
                  value={formData.coupon}
                  onChange={handleChange}
                  type="text"
                  placeholder={getText("couponPlaceholder")}
                  className="border rounded-lg p-2 flex-1"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="bg-[#0eadef] text-white px-4 py-2 rounded-lg hover:bg-[#0091cf]"
                >
                  {getText("apply")}
                </button>
              </div>
            )}
            {couponError && (
              <p className="text-red-500 text-sm mt-2">{couponError}</p>
            )}
          </div>
          <div className="bg-white rounded-lg shadow p-6 space-y-2">
            <h2 className="text-lg font-semibold mb-4">
              {getText("billingSummary")}
            </h2>
            {(() => {
              const symbol =
                currency === "euro" ? "€" : currency === "pound" ? "£" : "$";
              const format = (eurAmount) =>
                `${symbol}${Number(convertPrice(eurAmount || 0, currency, rates)).toFixed(2)}`;
              const totals = quote?.totals;
              if (!totals) {
                return (
                  <div className="flex justify-between">
                    <span>{getText("subtotal")}</span>
                    <span>
                      {symbol}
                      {Number(subtotal).toFixed(2)}
                    </span>
                  </div>
                );
              }
              return (
                <>
                  <div className="flex justify-between">
                    <span>{getText("subtotal")}</span>
                    <span>{format(totals.subtotal)}</span>
                  </div>
                  {Number(totals.discount) > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>
                        {getText("discount")}
                        {appliedCoupon ? ` (${appliedCoupon.code})` : ""}
                      </span>
                      <span>-{format(totals.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>{getText("shipping")}</span>
                    <span>{format(totals.shipping)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      {getText("tax")}
                      {vatQuote ? ` (${vatQuote.ratePercent}%)` : ""}
                    </span>
                    <span>{format(totals.tax)}</span>
                  </div>
                  <hr className="my-2" />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>{getText("grandTotal")}</span>
                    <span>{format(totals.grandTotal)}</span>
                  </div>
                </>
              );
            })()}
            <textarea
              name="orderComment"
              value={formData.orderComment}
              onChange={handleChange}
              placeholder={getText("orderCommentPlaceholder")}
              className="border rounded-lg p-2 w-full mt-4"
            />
            <div>
              <label className="flex items-center space-x-2 mt-2">
                <input
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  type="checkbox"
                  className="rounded"
                />
                <span>
                  {getText("agreeTerms")}{" "}
                  <Link
                    href="/terms-conditions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-red-500"
                  >
                    {getText("privacyTerms")}
                  </Link>
                </span>
              </label>
              {errors.agreeTerms && (
                <p className="text-red-500 text-sm mt-1">{errors.agreeTerms}</p>
              )}
              {submitError && (
                <p className="text-red-600 text-sm mt-2 font-medium">{submitError}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={isSubmitting || !formData.agreeTerms || quoteLoading}
              className={`w-full py-4 px-6 text-lg font-medium rounded-none transition-colors ${
                isSubmitting || !formData.agreeTerms || quoteLoading
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-[#0eadef] text-white hover:bg-[#00aef9]"
              }`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  {getText("processing")}
                </span>
              ) : (
                getText("checkout")
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}