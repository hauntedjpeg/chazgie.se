import { Container } from "@/components/site/container"
import { site } from "@/lib/site"

export default function HomePage() {
  return (
    <Container className="py-24">
      <h1 className="font-heading st-hero-sm text-ink">{site.name}</h1>
    </Container>
  )
}
