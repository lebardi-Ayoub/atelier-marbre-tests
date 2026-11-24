import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../api/api";
import { useLanguage } from "../../../contexts/LanguageContext"; 
import "../../../atelier.css";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 450;

const getTodayString = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const INITIAL_FORM = {
  clientName: "",
  phone: "",
  email: "",
  adresse: "",
  date: getTodayString(),
  livraison: "",
  typeProjet: "Cuisine",
  longueur: "",
  largeur: "",
  quantite: 1,
  finition: "Poli",
  remise: 0,
  advance: 0,
  statut: "En attente",
  notes: "",
};

const number = (value) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const getArray = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.stocks)) return data.stocks;
  if (Array.isArray(data?.stock)) return data.stock;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.["hydra:member"])) return data["hydra:member"];
  return [];
};

const getErrorMessage = (error) => {
  const data = error?.response?.data;
  if (typeof data === "string") return data;
  if (data) {
    const details = [data.message, data.detail, data.description, data.error].filter(Boolean);
    if (details.length) return details.join(" — ");
    return JSON.stringify(data);
  }
  return error?.message || "Une erreur est survenue.";
};

export default function CommandeForm() {
  const navigate = useNavigate();
  const { t, language } = useLanguage();

  const [checkingSub, setCheckingSub] = useState(true);
  const [isSubActive, setIsSubActive] = useState(true);

  const canvasRef = useRef(null);
  const [imageObj, setImageObj] = useState(null); // 👈 N7ottou l'image houni bech n3awdou nersmou ki tkammel

  // 👇 States mte3 l'Ta7rik (Drag & Drop)
  const [piecePos, setPiecePos] = useState({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const [form, setForm] = useState(INITIAL_FORM);
  const [stocks, setStocks] = useState([]);
  const [stockId, setStockId] = useState("");
  const [loadingStocks, setLoadingStocks] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const selectedStock = useMemo(
    () => stocks.find((stock) => String(stock.id) === String(stockId)),
    [stocks, stockId]
  );

  const stockName = selectedStock?.typeMarbre || selectedStock?.nom || selectedStock?.name || "";
  
  // 👇 FIX: URL mte3 l'image mrigla (m3a l'IP mte3 l'serveur)
  const stockImageUrl = useMemo(() => {
    if (!selectedStock) return null;
    const imgPath = selectedStock.imageUrl || selectedStock.image;
    if (!imgPath) return null;
    
    // Ken l'path deja fih http, nesta3mlouh direct
    if (imgPath.startsWith("http")) return imgPath;
    
    // Wala nzidou l'host mte3 l'API
    const host = window.location.hostname;
    const cleanPath = imgPath.startsWith("/") ? imgPath : `/${imgPath}`;
    return `http://${host}:8000${cleanPath}`;
  }, [selectedStock]);

  const pricePerM2 = number(
    selectedStock?.prixUnitaire ?? selectedStock?.prix_unitaire ?? selectedStock?.prixM2 ?? selectedStock?.prix_m2 ?? selectedStock?.prix ?? selectedStock?.price
  );

  const availableSurface = number(
    selectedStock?.surfaceDisponible ?? selectedStock?.surface_disponible ?? selectedStock?.surfaceAvailable ?? selectedStock?.surface_available ?? selectedStock?.quantiteDisponible ?? selectedStock?.stock
  );

  const longueurCm = number(form.longueur);
  const largeurCm = number(form.largeur);
  const quantite = Math.max(1, Math.floor(number(form.quantite)));

  const rectangleSurface = longueurCm > 0 && largeurCm > 0 ? (longueurCm * largeurCm * quantite) / 10000 : 0;
  const surface = rectangleSurface;

  const subtotal = surface * pricePerM2;
  const remise = Math.min(Math.max(0, number(form.remise)), subtotal);
  const totalPrice = Math.max(0, subtotal - remise);
  const advance = Math.min(Math.max(0, number(form.advance)), totalPrice);
  const reste = Math.max(0, totalPrice - advance);

  const money = (value) =>
    new Intl.NumberFormat("fr-TN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(number(value));

  const setField = (name, value) => {
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  // 👇 CHARGEMENT IMAGE MARBRE (Bech tet7arrek mrigla)
  useEffect(() => {
    if (stockImageUrl) {
      const img = new Image();
      img.crossOrigin = "Anonymous"; // Mohim barcha bech l'CORS ma yemna3ch
      img.src = stockImageUrl;
      img.onload = () => setImageObj(img); // N7ottouha fil state bech nersmouha
      img.onerror = () => {
        console.error("Image introuvable ou bloquée par CORS:", stockImageUrl);
        setImageObj(null);
      };
    } else {
      setImageObj(null);
    }
  }, [stockImageUrl]);

  // 👇 VERIFICATION ABONNEMENT
  useEffect(() => {
    const checkAbonnement = async () => {
      try {
        const res = await api.get("/abonnements");
        const aboList = res.data?.abonnements || res.data?.data || res.data;
        
        if (Array.isArray(aboList) && aboList.length > 0) {
          const latestAbo = aboList[0];
          if (latestAbo.isExpired) {
            setIsSubActive(false);
            setTimeout(() => navigate("/atelier/dashboard"), 3000);
          }
        } else {
          setIsSubActive(false);
          setTimeout(() => navigate("/atelier/dashboard"), 3000);
        }
      } catch (err) {
        console.error("Erreur check abonnement:", err);
        setIsSubActive(false);
        setTimeout(() => navigate("/atelier/dashboard"), 3000);
      } finally {
        setCheckingSub(false);
      }
    };
    checkAbonnement();
  }, [navigate]);

  const loadStocks = useCallback(async () => {
    setLoadingStocks(true);
    setErrorMessage("");
    try {
      const response = await api.get("/stock");
      const list = getArray(response);
      setStocks(list);
      if (list.length === 0) setErrorMessage(t("noStock") || "Aucun stock disponible.");
    } catch (error) {
      console.error("Erreur chargement stock :", error);
      setErrorMessage("Impossible de charger le stock. " + getErrorMessage(error));
    } finally {
      setLoadingStocks(false);
    }
  }, [t]);

  useEffect(() => {
    if (isSubActive) {
      loadStocks();
    }
  }, [loadStocks, isSubActive]);

  // 👇 DESSIN DU CANVAS (M3A L'IMAGE 3D)
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Fond w Grille
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    for (let x = 0; x <= CANVAS_WIDTH; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_HEIGHT); ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_HEIGHT; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y); ctx.stroke();
    }

    if (longueurCm > 0 && largeurCm > 0) {
      const maxW = CANVAS_WIDTH - 150;
      const maxH = CANVAS_HEIGHT - 150;
      const scale = Math.min(maxW / longueurCm, maxH / largeurCm, 2.5); 
      
      const w = longueurCm * scale;
      const h = largeurCm * scale;
      const x = piecePos.x; 
      const y = piecePos.y; 

      // 👇 DHAL (EFFET 3D)
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      ctx.fillRect(x + 8, y + 8, w, h);

      // 👇 HAJET MTE3 L'3D (L'jnebet)
      ctx.fillStyle = "rgba(0,0,0,0.2)"; // Jneb louta
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x + 8, y + h + 8);
      ctx.lineTo(x + w + 8, y + h + 8);
      ctx.lineTo(x + w, y + h);
      ctx.fill();

      ctx.fillStyle = "rgba(0,0,0,0.1)"; // Jneb l'ymin
      ctx.beginPath();
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w + 8, y + 8);
      ctx.lineTo(x + w + 8, y + h + 8);
      ctx.lineTo(x + w, y + h);
      ctx.fill();

      // 👇 Rasm l'Image wala Fallback (Ken l'image tetla3)
      if (imageObj) {
        // Nersmou l'image mte3 l'marbre l'7a9i9iya
        ctx.drawImage(imageObj, x, y, w, h);
      } else {
        // Fallback: Texture rmed khfifa (ken l'image mch mawjouda)
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1;
        for(let i=0; i<w; i+=20) {
          ctx.beginPath(); ctx.moveTo(x+i, y); ctx.lineTo(x+i, y+h); ctx.stroke();
        }
      }

      // Bordura k7la khfifa
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, w, h);

      // L'ktiba mte3 l'9yassat (m3a fond byedh bech tet9ra)
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.fillRect(x + w / 2 - 50, y + h / 2 - 15, 100, 30);

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 15px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${longueurCm} x ${largeurCm}`, x + w / 2, y + h / 2);

    } else {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "16px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Saisissez les dimensions pour voir le plan", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    }
  }, [longueurCm, largeurCm, piecePos, imageObj]); // 👈 imageObj fil deps bech nersmou ki tetjib l'image

  useEffect(() => { drawCanvas(); }, [drawCanvas]);

  // 👇 TA7RIK L'PIECE
  const handlePointerDown = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = (clientX - rect.left) * (CANVAS_WIDTH / rect.width);
    const y = (clientY - rect.top) * (CANVAS_HEIGHT / rect.height);

    const maxW = CANVAS_WIDTH - 150;
    const maxH = CANVAS_HEIGHT - 150;
    const scale = Math.min(maxW / longueurCm, maxH / largeurCm, 2.5);
    const w = longueurCm * scale;
    const h = largeurCm * scale;

    if (x >= piecePos.x && x <= piecePos.x + w && y >= piecePos.y && y <= piecePos.y + h) {
      setIsDragging(true);
      setDragOffset({ x: x - piecePos.x, y: y - piecePos.y });
    }
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const x = (clientX - rect.left) * (CANVAS_WIDTH / rect.width);
    const y = (clientY - rect.top) * (CANVAS_HEIGHT / rect.height);

    setPiecePos({
      x: Math.max(0, Math.min(x - dragOffset.x, CANVAS_WIDTH - 50)),
      y: Math.max(0, Math.min(y - dragOffset.y, CANVAS_HEIGHT - 50))
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const buildSchema = () => ({
    longueurCm, largeurCm, quantite, surfaceCalculee: Number(surface.toFixed(4)),
    stockId: selectedStock?.id ?? null, marbre: stockName || null
  });

  const validateForm = () => {
    if (!form.clientName.trim()) return t("clientName") + " est obligatoire.";
    if (!form.phone.trim()) return t("phone") + " est obligatoire.";
    if (!form.typeProjet) return "Choisis le type de projet.";
    if (!selectedStock) return "Choisis un type de marbre dans le stock.";
    if (longueurCm <= 0 || largeurCm <= 0) return "Saisis une longueur et une largeur positives en centimètres.";
    if (quantite < 1) return "La quantité doit être au moins égale à 1.";
    if (surface <= 0) return "La surface calculée doit être supérieure à zéro.";
    if (availableSurface > 0 && surface > availableSurface) return `Surface insuffisante. Disponible : ${availableSurface} m².`;
    if (number(form.advance) > totalPrice) return "L'avance ne peut pas dépasser le prix total.";
    if (number(form.remise) > subtotal) return "La remise ne peut pas dépasser le prix brut.";
    if (form.livraison && form.date && form.livraison < form.date) {
      return "La date de livraison ne peut pas être antérieure à la date de commande.";
    }
    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage(""); setSuccessMessage("");
    const validationError = validateForm();
    if (validationError) { setErrorMessage(validationError); return; }

    const schemaData = buildSchema();
    const payload = {
      clientName: form.clientName.trim(), phone: form.phone.trim(), email: form.email.trim() || null, adresse: form.adresse.trim() || null,
      date: form.date || null, livraison: form.livraison || null, typeProjet: form.typeProjet,
      longueur: Number((longueurCm / 100).toFixed(4)), largeur: Number((largeurCm / 100).toFixed(4)), quantite,
      surface: Number(surface.toFixed(4)), prix: Number(totalPrice.toFixed(2)), prixM2: Number(pricePerM2.toFixed(2)),
      totalPrice: Number(totalPrice.toFixed(2)), remise: Number(remise.toFixed(2)), advance: Number(advance.toFixed(2)), reste: Number(reste.toFixed(2)),
      statut: form.statut, notes: form.notes.trim() || null, finition: form.finition,
      stockId: selectedStock?.id ?? null, marbre: stockName || null, typeMarbre: stockName || null,
      schemaDessin: JSON.stringify(schemaData),
    };

    try {
      setSubmitting(true);
      await api.post("/commandes", payload);
      setSuccessMessage(t("commandeCreated") || "Commande créée avec succès !");
      setTimeout(() => navigate("/atelier/commandes"), 1000);
    } catch (error) {
      setErrorMessage(`Échec de création : ${getErrorMessage(error)}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingSub) {
    return <div style={{ padding: 50, textAlign: "center", color: "#64748b" }}>⏳ Vérification de l'abonnement...</div>;
  }

  if (!isSubActive) {
    return (
      <div style={{ padding: 50, textAlign: "center", background: "#fef2f2", minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontSize: "60px", marginBottom: "20px" }}>🚫</div>
        <h2 style={{ color: "#b91c1c", marginBottom: "10px" }}>Accès refusé</h2>
        <p style={{ color: "#7f1d1d", fontSize: "16px", maxWidth: "400px", lineHeight: "1.5" }}>
          Votre abonnement est expiré ou inexistant. <br />
          Veuillez contacter l'administrateur pour le renouveler.
        </p>
        <p style={{ color: "#94a3b8", fontSize: "14px", marginTop: "20px" }}>Redirection vers le tableau de bord...</p>
      </div>
    );
  }

  return (
    <div className="mobile-app-view" style={{ paddingBottom: "90px", direction: language === 'ar' ? 'rtl' : 'ltr' }}>
      
      <div className="page-header" style={{ padding: "20px 20px 10px", display: "flex", flexDirection: "column", gap: "15px" }}>
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: "800", color: "#0f172a", margin: "0 0 5px" }}>
            + {t("nouvelleCommande") || "Nouvelle commande"}
          </h1>
          <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
            {t("createCommandeDescription") || "Créer une commande et dessiner la zone."}
          </p>
        </div>
        <button
          onClick={() => navigate("/atelier/commandes")}
          style={{ width: "100%", padding: "12px", borderRadius: "12px", background: "#f1f5f9", border: "1px solid #e2e8f0", fontWeight: "bold", color: "#334155", cursor: "pointer" }}
        >
          ← {t("retourCommandes") || "Retour aux commandes"}
        </button>
      </div>

      {errorMessage && (
        <div style={{ margin: "0 20px 15px", padding: "12px", background: "#fee2e2", color: "#b91c1c", borderRadius: "8px", fontSize: "14px", fontWeight: "600" }}>
          ⚠️ {errorMessage}
        </div>
      )}

      {successMessage && (
        <div style={{ margin: "0 20px 15px", padding: "12px", background: "#dcfce7", color: "#166534", borderRadius: "8px", fontSize: "14px", fontWeight: "600" }}>
          ✅ {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ padding: "0 20px" }}>
        
        {/* 1. CLIENT */}
        <div className="section-card" style={{ marginBottom: "20px" }}>
          <h2 style={{ fontSize: "16px", marginBottom: "15px", color: "#0f172a" }}>1. {t("client") || "Client"}</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
            <div>
              <label style={labelStyle}>{t("clientName") || "Nom"} *</label>
              <input type="text" value={form.clientName} onChange={(e) => setField("clientName", e.target.value)} style={inputStyle} required />
            </div>
            <div>
              <label style={labelStyle}>{t("phone") || "Téléphone"} *</label>
              <input type="tel" value={form.phone} onChange={(e) => setField("phone", e.target.value)} style={inputStyle} required />
            </div>
            <div>
              <label style={labelStyle}>{t("email") || "Email"}</label>
              <input type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>{t("address") || "Adresse"}</label>
              <input type="text" value={form.adresse} onChange={(e) => setField("adresse", e.target.value)} style={inputStyle} />
            </div>
          </div>
        </div>

        {/* 2. DETAILS */}
        <div className="section-card" style={{ marginBottom: "20px" }}>
          <h2 style={{ fontSize: "16px", marginBottom: "15px", color: "#0f172a" }}>2. {t("details") || "Détails"}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>{t("dateCommande") || "Date commande"}</label>
              <input type="date" value={form.date} onChange={(e) => setField("date", e.target.value)} max={getTodayString()} style={inputStyle} />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={labelStyle}>{t("livraison") || "Date livraison"}</label>
              <input type="date" value={form.livraison} onChange={(e) => setField("livraison", e.target.value)} min={form.date} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>{t("typeProjet") || "Projet"} *</label>
              <select value={form.typeProjet} onChange={(e) => setField("typeProjet", e.target.value)} style={inputStyle}>
                <option value="Cuisine">Cuisine</option>
                <option value="Salle de bain">Salle de bain</option>
                <option value="Escalier">Escalier</option>
                <option value="Sol">Sol</option>
                <option value="Mur">Mur</option>
                <option value="Table">Table</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>{t("marbleType") || "Marbre"} *</label>
              <select value={stockId} onChange={(e) => setStockId(e.target.value)} style={inputStyle} required disabled={loadingStocks}>
                <option value="">{loadingStocks ? "..." : "Choisir"}</option>
                {stocks.map((s) => (
                  <option key={s.id} value={s.id}>{s.typeMarbre || s.nom || `Stock ${s.id}`}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>{t("length") || "Longueur (cm)"} *</label>
              <input type="number" min="0.01" step="0.01" value={form.longueur} onChange={(e) => setField("longueur", e.target.value)} style={inputStyle} required />
            </div>
            <div>
              <label style={labelStyle}>{t("width") || "Largeur (cm)"} *</label>
              <input type="number" min="0.01" step="0.01" value={form.largeur} onChange={(e) => setField("largeur", e.target.value)} style={inputStyle} required />
            </div>
            <div>
              <label style={labelStyle}>{t("quantity") || "Quantité"}</label>
              <input type="number" min="1" step="1" value={form.quantite} onChange={(e) => setField("quantite", e.target.value)} style={inputStyle} required />
            </div>
            <div>
              <label style={labelStyle}>{t("finition") || "Finition"}</label>
              <select value={form.finition} onChange={(e) => setField("finition", e.target.value)} style={inputStyle}>
                <option value="Poli">Poli</option>
                <option value="Mat">Mat</option>
                <option value="Adouci">Adouci</option>
                <option value="Brut">Brut</option>
              </select>
            </div>
          </div>

          {selectedStock && (
            <div style={{ marginTop: "15px", padding: "12px", background: "#f8fafc", borderRadius: "10px", display: "flex", gap: "15px", alignItems: "center" }}>
              {stockImageUrl && <img src={stockImageUrl} alt={stockName} style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "8px" }} />}
              <div>
                <strong style={{ fontSize: "14px", display: "block" }}>{stockName}</strong>
                <span style={{ fontSize: "12px", color: "#64748b" }}>{t("prixM2")}: {money(pricePerM2)} TND</span><br/>
                <span style={{ fontSize: "12px", color: "#64748b" }}>{t("availableSurface")}: {availableSurface} m²</span>
              </div>
            </div>
          )}
        </div>

        {/* 3. DESSIN (Image 3D + Drag) */}
        <div className="section-card" style={{ marginBottom: "20px" }}>
          <h2 style={{ fontSize: "16px", marginBottom: "10px", color: "#0f172a" }}>3. {t("dessinZone") || "Dessin de la zone"}</h2>
          <p style={{ fontSize: "12px", color: "#64748b", marginBottom: "10px" }}>👆 Cliquez et glissez la pièce pour la déplacer.</p>
          
          <div style={{ width: "100%", overflowX: "auto", borderRadius: "8px", border: "1px solid #cbd5e1" }}>
            <canvas
              ref={canvasRef} 
              width={CANVAS_WIDTH} 
              height={CANVAS_HEIGHT}
              style={{ display: "block", width: "100%", maxWidth: CANVAS_WIDTH, cursor: isDragging ? "grabbing" : "grab", touchAction: "none" }}
              onMouseDown={handlePointerDown}
              onMouseMove={handlePointerMove}
              onMouseUp={handlePointerUp}
              onMouseLeave={handlePointerUp}
              onTouchStart={handlePointerDown}
              onTouchMove={handlePointerMove}
              onTouchEnd={handlePointerUp}
            />
          </div>
        </div>

        {/* 4. PRIX ET PAIEMENT */}
        <div className="section-card" style={{ marginBottom: "20px" }}>
          <h2 style={{ fontSize: "16px", marginBottom: "15px", color: "#0f172a" }}>4. {t("prixPaiement") || "Prix et paiement"}</h2>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginBottom: "15px" }}>
            <div>
              <label style={labelStyle}>{t("remise") || "Remise (DT)"}</label>
              <input type="number" min="0" step="0.01" value={form.remise} onChange={(e) => setField("remise", e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>{t("advance") || "Avance (DT)"}</label>
              <input type="number" min="0" step="0.01" value={form.advance} onChange={(e) => setField("advance", e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ background: "#f8fafc", padding: "15px", borderRadius: "12px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
            <div style={{ fontSize: "13px", color: "#64748b" }}>{t("surface")}: <br/><b style={{ color: "#0f172a", fontSize: "15px" }}>{surface.toFixed(4)} m²</b></div>
            <div style={{ fontSize: "13px", color: "#64748b" }}>{t("prixBrut") || "Prix brut"}: <br/><b style={{ color: "#0f172a", fontSize: "15px" }}>{money(subtotal)} DT</b></div>
            <div style={{ fontSize: "13px", color: "#64748b" }}>{t("total")}: <br/><b style={{ color: "#4f46e5", fontSize: "15px" }}>{money(totalPrice)} DT</b></div>
            <div style={{ fontSize: "13px", color: "#64748b" }}>{t("reste")}: <br/><b style={{ color: "#dc2626", fontSize: "15px" }}>{money(reste)} DT</b></div>
          </div>
        </div>

        {/* 5. NOTES */}
        <div className="section-card" style={{ marginBottom: "20px" }}>
          <h2 style={{ fontSize: "16px", marginBottom: "15px", color: "#0f172a" }}>5. {t("notes") || "Notes"}</h2>
          <textarea rows="3" value={form.notes} onChange={(e) => setField("notes", e.target.value)} placeholder={t("remarques") || "Remarques..."} style={{ ...inputStyle, resize: "vertical" }} />
        </div>

        {/* BOUTONS D'ACTION */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <button type="submit" className="primary" disabled={submitting || loadingStocks} style={{ flex: 2, padding: "16px", fontSize: "15px" }}>
            {submitting ? t("saving") || "Enregistrement..." : t("save") || "Créer la commande"}
          </button>
          <button type="button" onClick={() => navigate("/atelier/commandes")} disabled={submitting} style={{ flex: 1, padding: "16px", background: "#f1f5f9", color: "#475569", borderRadius: "12px", border: "none", fontWeight: "bold", cursor: "pointer" }}>
            {t("cancel") || "Annuler"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ================================================================
// STYLES INLINE
// ================================================================
const labelStyle = { display: "block", marginBottom: "5px", fontSize: "13px", fontWeight: "600", color: "#475569" };

const inputStyle = { 
  width: "100%", 
  padding: "12px", 
  borderRadius: "10px", 
  border: "1px solid #cbd5e1", 
  fontSize: "14px", 
  outline: "none",
  direction: "ltr", 
  textAlign: "right" 
};