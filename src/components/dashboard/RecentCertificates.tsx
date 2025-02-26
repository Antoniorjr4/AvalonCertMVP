// src/components/dashboard/RecentCertificates.tsx
import type { Certificate } from "@/types/certificate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface RecentCertificatesProps {
  certificates: Certificate[];
}

export function RecentCertificates({ certificates }: RecentCertificatesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Certificados Recentes</CardTitle>
      </CardHeader>
      <CardContent>
        {certificates.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhum certificado emitido recentemente.
          </p>
        ) : (
          <div className="space-y-8">
            {certificates.map((cert, index) => (
              <div key={cert.numericId || index} className="flex items-center">
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {cert.category}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {cert.certificateType}
                  </p>
                </div>
                <div className="ml-auto text-sm text-muted-foreground">
                  {cert.timestamp
                    ? formatDistanceToNow(new Date(cert.timestamp * 1000), {
                        addSuffix: true,
                        locale: ptBR,
                      })
                    : "Data não disponível"}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}