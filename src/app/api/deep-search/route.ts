import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { companyName, website, sector } = await req.json();

    if (!companyName) {
      return NextResponse.json(
        { error: "companyName is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.PERPLEXITY_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "PERPLEXITY_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const systemPrompt = `Você é um analista de inteligência comercial B2B (SDR Sênior).
Gere um dossiê estratégico sobre a empresa solicitada.
Retorne APENAS um JSON válido (sem markdown, sem \`\`\`json) com esta estrutura:
{
  "decisores": [{ "nome": "String", "cargo": "String", "linkedin_ou_fonte": "String" }],
  "contexto_recente": "Resumo de 1 frase para quebra-gelo (notícia/post recente)",
  "analise_dor": {
    "reputacao_online": "Resumo curto",
    "ponto_fraco_digital": "Crítica construtiva (ex: site lento, sem pixels, redes paradas)"
  },
  "perfil": {
    "tom_de_voz": "Formal/Jovem/Técnico",
    "publico_alvo": "Descrição curta"
  },
  "stack_tecnologico": ["Lista de ferramentas prováveis detectadas ou citadas"]
}`;

    const userPrompt = `Empresa: ${companyName}${website ? `\nWebsite: ${website}` : ""}${sector ? `\nSetor: ${sector}` : ""}`;

    const response = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "sonar",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Perplexity API error:", errorText);
      return NextResponse.json(
        { error: "Failed to fetch from Perplexity API" },
        { status: response.status }
      );
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: "Empty response from Perplexity API" },
        { status: 500 }
      );
    }

    try {
      // Clean content in case there are markdown code blocks
      const cleanContent = content.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsedData = JSON.parse(cleanContent);
      
      // Validação e normalização básica para garantir que o frontend não quebre
      const normalizedData = {
        decisores: Array.isArray(parsedData.decisores) ? parsedData.decisores : [],
        contexto_recente: parsedData.contexto_recente || "Informação não disponível no momento.",
        analise_dor: {
          reputacao_online: parsedData.analise_dor?.reputacao_online || "Sem dados específicos.",
          ponto_fraco_digital: parsedData.analise_dor?.ponto_fraco_digital || "Nenhuma falha crítica detectada."
        },
        perfil: {
          tom_de_voz: parsedData.perfil?.tom_de_voz || "Não identificado.",
          publico_alvo: parsedData.perfil?.publico_alvo || "Geral."
        },
        stack_tecnologico: Array.isArray(parsedData.stack_tecnologico) ? parsedData.stack_tecnologico : []
      };

      return NextResponse.json(normalizedData);
    } catch (parseError) {
      console.error("Failed to parse JSON from Perplexity:", content);
      return NextResponse.json(
        { error: "Invalid JSON response from Perplexity API" },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("DeepSearch API Route Error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
