import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Nft } from "@/api/nfts";

export function NftInformation({ nft }: { nft: Nft }) {
  const [tab, setTab] = useState<"details" | "reviews">("details");
  const reviews = nft.reviewSummaries ?? [];

  const detailRows = [
    {
      label: "Rede",
      description: `Cunhado na ${nft.network} com procedência imutável e metadados armazenados no IPFS.`,
    },
    {
      label: "Contrato",
      description: `O criador recebe ${nft.royaltyPercent ?? 5}% nas vendas secundárias, pagos automaticamente pelos mercados compatíveis.`,
    },
    {
      label: "Direitos autorais",
      description: `Contrato inteligente ERC-721 verificado: ${nft.contractAddress ?? "0x7A42...19E8"}.`,
    },
  ];

  return (
    <section
      className="mt-10 space-y-5 md:col-span-2"
      aria-label="Informações do NFT"
    >
      <div
        role="tablist"
        aria-label="Informações e avaliações"
        className="flex gap-6 border-b border-border-soft"
      >
        <Button
          role="tab"
          aria-selected={tab === "details"}
          variant="ghost"
          onClick={() => setTab("details")}
          className="rounded-none border-b-2 border-transparent px-0 aria-selected:border-primary aria-selected:text-primary"
        >
          Detalhes do NFT
        </Button>
        <Button
          role="tab"
          aria-selected={tab === "reviews"}
          variant="ghost"
          onClick={() => setTab("reviews")}
          className="rounded-none border-b-2 border-transparent px-0 aria-selected:border-primary aria-selected:text-primary"
        >
          Avaliações de colecionadores ({reviews.length})
        </Button>
      </div>

      {tab === "details" ? (
        <div
          role="tabpanel"
          className="grid gap-4 text-body-14-regular-24 text-copy-secondary"
        >
          <p>
            {nft.name} é uma obra digital colecionável da coleção{" "}
            {nft.collection}. Cada atributo fica armazenado nos metadados do
            token e verificado na rede {nft.network}. A obra explora identidade,
            movimento e luz em um mundo digital sem fronteiras.
          </p>
          <p>
            A propriedade inclui a arte em alta resolução, lançamentos
            exclusivos para colecionadores e um registro permanente de
            procedência na rede. {nft.creator ?? "A equipe criadora"} recebe
            direitos autorais nas vendas secundárias.
          </p>

          <dl className="grid gap-4">
            {detailRows.map(({ label, description }) => (
              <div key={label}>
                <dt className="font-bold text-foreground">{label}:</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <div role="tabpanel" className="grid gap-4 md:grid-cols-3">
          {reviews.length ? (
            reviews.map((review, index) => (
              <article
                key={`${review.author}-${index}`}
                className="grid content-start gap-3 rounded-md bg-surface p-4"
              >
                <div className="flex justify-between gap-2">
                  <strong>{review.author}</strong>
                  <span
                    className="flex items-center text-primary"
                    aria-label={`${review.rating} de 5 estrelas`}
                  >
                    {"★".repeat(review.rating)}
                    <span className="text-copy-secondary">
                      {"☆".repeat(5 - review.rating)}
                    </span>
                  </span>
                </div>
                <p className="text-sm text-copy-secondary">{review.text}</p>
                <time className="text-xs text-copy-secondary">
                  {review.date}
                </time>
              </article>
            ))
          ) : (
            <p className="text-sm text-copy-secondary">
              Ainda não há avaliações para este NFT.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
