/**
 * ゼビオス (XEVIOS) オンラインランキング用 Cloudflare Worker
 * 
 * [デプロイ手順]
 * 1. Cloudflare Dashboard (https://dash.cloudflare.com/) にログイン
 * 2. 左メニュー「Workers & Pages」 -> 「アプリケーションの作成」 -> 「Worker の作成」をクリック
 * 3. Worker名に「xevios-ranking」と入力して「デプロイ」をクリック
 * 4. 左メニュー「Workers & Pages」 -> 「KV」から「名前空間の作成」をクリック
 *    名前空間名に「XEVIOS_KV」と入力して作成
 * 5. 作成した Worker（xevios-ranking）の設定画面 -> 「バインディング」タブを開く
 * 6. 「バインディングを追加」 -> 「KV名前空間」を選択
 *    - 変数名: XEVIOS_KV
 *    - KV名前空間: XEVIOS_KV を選択して「保存」
 * 7. Worker の「コードを編集」を開き、このファイル (worker.js) の内容をすべて貼り付けて「保存してデプロイ」
 * 8. 発行されたURL（例: https://xevios-ranking.wataruhajimei.workers.dev）が
 *    src/main.js 内の API_URL と一致していることを確認します。
 */

export default {
    async fetch(request, env, ctx) {
        // CORS設定（すべての端末・Webページからのアクセスを許可）
        const corsHeaders = {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        };

        // プリフライトリクエストの処理
        if (request.method === "OPTIONS") {
            return new Response(null, { headers: corsHeaders });
        }

        const KV = env.XEVIOS_KV || env.SCORES || env.LEADERBOARD;
        if (!KV) {
            return new Response(JSON.stringify({ error: "KV 'XEVIOS_KV' is not configured." }), {
                status: 500,
                headers: { "Content-Type": "application/json", ...corsHeaders }
            });
        }

        const url = new URL(request.url);

        // --- GET: ランキング一覧の取得 (/ または /ranking) ---
        if (request.method === "GET") {
            try {
                const rankingData = await KV.get("ranking", { type: "json" });
                return new Response(JSON.stringify(rankingData || []), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });
            } catch (e) {
                return new Response(JSON.stringify({ error: "Failed to fetch ranking." }), {
                    status: 500,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });
            }
        }

        // --- POST: スコアの送信 (/ または /submit) ---
        if (request.method === "POST") {
            try {
                const body = await request.json();
                const { name, score, date } = body;

                if (!name || typeof score !== "number" || isNaN(score) || score < 0) {
                    return new Response(JSON.stringify({ error: "Invalid data." }), {
                        status: 400,
                        headers: { ...corsHeaders, "Content-Type": "application/json" }
                    });
                }

                const cleanName = String(name).trim().toUpperCase().replace(/[^A-Z0-9_ -]/g, '').slice(0, 10) || "UNKNOWN";
                const numScore = Math.floor(score);
                const scoreDate = date || new Date().toISOString();

                // 所在地情報の取得 (Cloudflare request.cf)
                let loc = "Unknown";
                if (request.cf) {
                    const country = request.cf.country || "";
                    const city = request.cf.city || "";
                    if (city && country) {
                        loc = `${city}, ${country}`;
                    } else if (country) {
                        loc = country;
                    } else if (city) {
                        loc = city;
                    }
                }

                // 現在のランキングデータをKVから取得
                let ranking = await KV.get("ranking", { type: "json" }) || [];

                // 同一プレイヤー名の自己ベスト判定（すでにスコアがある場合は高い方で更新）
                const existingIndex = ranking.findIndex(r => r.name === cleanName);
                if (existingIndex >= 0) {
                    if (numScore > ranking[existingIndex].score) {
                        ranking[existingIndex] = {
                            name: cleanName,
                            score: numScore,
                            date: scoreDate,
                            location: loc
                        };
                    } else {
                        // 既存の記録の方が高いためランキング自体は更新せず現状を返却
                        return new Response(JSON.stringify({ success: true, updated: false, ranking }), {
                            headers: { ...corsHeaders, "Content-Type": "application/json" }
                        });
                    }
                } else {
                    ranking.push({
                        name: cleanName,
                        score: numScore,
                        date: scoreDate,
                        location: loc
                    });
                }

                // スコア降順にソート
                ranking.sort((a, b) => b.score - a.score);

                // 上位100件までに制限
                ranking = ranking.slice(0, 100);

                // KVに保存
                await KV.put("ranking", JSON.stringify(ranking));

                return new Response(JSON.stringify({ success: true, updated: true, ranking }), {
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });
            } catch (e) {
                return new Response(JSON.stringify({ error: "Failed to save score." }), {
                    status: 500,
                    headers: { ...corsHeaders, "Content-Type": "application/json" }
                });
            }
        }

        return new Response("Method not allowed", { status: 405, headers: corsHeaders });
    }
};
