export const telHref = (phone: string) => "tel:" + phone.replace(/[^0-9+]/g, "");

export const waHref = (number: string, text = "Hi Icon Conveyors, I'd like a quote for ") =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
