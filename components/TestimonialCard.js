export default function TestimonialCard({ item }) {
  const date = item.testimonial_date;
  const formattedDate = date ? new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`)) : null;
  return <figure className="smkh-testimonial"><blockquote>“{item.quote}”</blockquote>{(item.attribution || formattedDate) && <figcaption>{item.attribution}{item.attribution && formattedDate && <span aria-hidden="true"> · </span>}{formattedDate && <time dateTime={date}>{formattedDate}</time>}</figcaption>}</figure>;
}
