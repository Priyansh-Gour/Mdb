import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Clock,
  Info,
  Download,
  Eye,
  BookOpen,
  Calendar,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type Doc = {
  id: string;
  title: string;
  description?: string | null;
  file_type?: string | null;
  file_size?: string | null;
  last_updated?: string | null;
  storage_path: string; // e.g. "pdfs/1700000_fee_structure.pdf"
  category: "admission" | "academic" | "info" | "notice";
  is_new: boolean;
};

const iconFor = () => <FileText className="h-6 w-6" />;

const Section = ({
  title,
  documents,
  publicUrlOf,
}: {
  title: string;
  documents: Doc[];
  publicUrlOf: (d: Doc) => string;
}) => (
  <section className="py-16">
    <div className="container mx-auto px-4">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-foreground mb-4">{title}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {documents.map((doc) => (
          <Card key={doc.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center">
                  {iconFor()}
                  <div className="ml-3">
                    <Badge variant="outline" className="text-xs">
                      {doc.file_type || "PDF"}
                    </Badge>
                    {doc.is_new && (
                      <Badge className="ml-2 bg-green-600 text-white text-xs">
                        NEW
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <CardTitle className="text-lg leading-tight">
                {doc.title}
              </CardTitle>
              {doc.description && (
                <p className="text-sm text-muted-foreground">
                  {doc.description}
                </p>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-muted-foreground mb-4">
                {doc.last_updated && (
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>Updated: {doc.last_updated}</span>
                  </div>
                )}
                {doc.file_size && (
                  <div className="flex items-center">
                    <Info className="h-4 w-4 mr-2" />
                    <span>Size: {doc.file_size}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <a
                  href={publicUrlOf(doc)}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="flex-1"
                >
                  <Button
                    size="sm"
                    className="w-full bg-forest-green hover:bg-earth-brown"
                  >
                    <Download className="h-4 w-4 mr-2" /> Download
                  </Button>
                </a>
                <a href={publicUrlOf(doc)} target="_blank" rel="noreferrer">
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                </a>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  </section>
);

export default function Downloads() {
  const [docs, setDocs] = useState<Doc[]>([]);

  useEffect(() => {
    supabase
      .from("documents")
      .select("*")
      .order("created_at", { ascending: false } as any)
      .then(({ data }) => setDocs((data || []) as any));
  }, []);

  const groups = useMemo(
    () => ({
      admission: docs.filter((d) => d.category === "admission"),
      academic: docs.filter((d) => d.category === "academic"),
      info: docs.filter((d) => d.category === "info"),
      notice: docs.filter((d) => d.category === "notice"),
    }),
    [docs]
  );

  const publicUrlOf = (d: Doc) => {
    const key = d.storage_path.replace(/^pdfs\//, "");
    return supabase.storage.from("pdfs").getPublicUrl(key).data.publicUrl;
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="pt-32">
        {/* Hero */}
        <section className="bg-gradient-to-b from-forest-green to-earth-brown text-white py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Downloads</h1>
            <p className="text-xl mb-8 max-w-3xl mx-auto">
              Access important documents, forms, notices, and information
              materials.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Badge variant="secondary" className="text-lg px-6 py-2">
                <FileText className="h-4 w-4 mr-2" /> Admission Forms
              </Badge>
              <Badge variant="secondary" className="text-lg px-6 py-2">
                <BookOpen className="h-4 w-4 mr-2" /> Academic Documents
              </Badge>
              <Badge variant="secondary" className="text-lg px-6 py-2">
                <Calendar className="h-4 w-4 mr-2" /> Notices & Updates
              </Badge>
            </div>
          </div>
        </section>

        <Section
          title="Admission Forms & Documents"
          documents={groups.admission}
          publicUrlOf={publicUrlOf}
        />
        <Section
          title="Academic Documents"
          documents={groups.academic}
          publicUrlOf={publicUrlOf}
        />
        <Section
          title="School Information"
          documents={groups.info}
          publicUrlOf={publicUrlOf}
        />
        <Section
          title="Notices & Updates"
          documents={groups.notice}
          publicUrlOf={publicUrlOf}
        />
      </main>
      <Footer />
    </div>
  );
}
