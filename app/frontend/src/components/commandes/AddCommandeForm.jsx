import { useState } from "react";
import {
  FiUser,
  FiPhone,
  FiMapPin,
  FiRuler,
  FiDollarSign,
  FiTag,
  FiCalendar,
  FiFileText,
  FiLoader,
  FiCheckCircle,
} from "react-icons/fi";

export default function AddCommandeForm({ onSubmit, onCancel, initialData = null, isEditing = false }) {
  const [formData, setFormData] = useState({
    name: initialData?.client?.name || "",
    phone: initialData?.client?.phone || "",
    adresse: initialData?.client?.adresse || "",
    typeMarbre: initialData?.typeMarbre || "",
    longueur: initialData?.longueur || "",
    largeur: initialData?.largeur || "",
    prix: initialData?.prix || "",
    dateLivraison: initialData?.dateLivraison || "",
    notes: initialData?.notes || "",
    statutAvancement: initialData?.statutAvancement || "en_attente",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.phone.trim()) newErrors.phone = "Le numéro de téléphone est requis";
    if (!formData.typeMarbre.trim()) newErrors.typeMarbre = "Le type de marbre est requis";
    if (!formData.longueur) newErrors.longueur = "La longueur est requise";
    else if (isNaN(formData.longueur) || Number(formData.longueur) <= 0)
      newErrors.longueur = "Longueur invalide (positive)";
    if (!formData.largeur) newErrors.largeur = "La largeur est requise";
    else if (isNaN(formData.largeur) || Number(formData.largeur) <= 0)
      newErrors.largeur = "Largeur invalide (positive)";
    if (!formData.prix) newErrors.prix = "Le prix unitaire est requis";
    else if (isNaN(formData.prix) || Number(formData.prix) <= 0)
      newErrors.prix = "Prix invalide (positif)";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: formData.name,
        phone: formData.phone,
        adresse: formData.adresse,
        typeMarbre: formData.typeMarbre,
        longueur: parseFloat(formData.longueur),
        largeur: parseFloat(formData.largeur),
        prix: parseFloat(formData.prix),
        dateLivraison: formData.dateLivraison || null,
        notes: formData.notes,
        statutAvancement: formData.statutAvancement,
      });
      setSuccess(true);
      if (!isEditing) {
        setFormData({
          name: "",
          phone: "",
          adresse: "",
          typeMarbre: "",
          longueur: "",
          largeur: "",
          prix: "",
          dateLivraison: "",
          notes: "",
          statutAvancement: "en_attente",
        });
      }
      setTimeout(() => setSuccess(false), 3000);
      if (onCancel && !isEditing) onCancel(); // ferme la modale après création
    } catch (error) {
      console.error(error);
      setErrors({ submit: "Erreur lors de l'enregistrement" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Styles (inchangés, légèrement adaptés)
  const formContainer = {
    backgroundColor: "#fff",
    borderRadius: "24px",
    padding: "1.5rem",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    border: "1px solid #e2e8f0",
    maxWidth: "700px",
    margin: "0 auto",
  };
  const title = {
    fontSize: "1.4rem",
    fontWeight: "600",
    marginBottom: "1.5rem",
    color: "#1e293b",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  };
  const formGroup = { marginBottom: "1.2rem" };
  const label = {
    display: "block",
    marginBottom: "0.5rem",
    fontWeight: "500",
    color: "#334155",
    fontSize: "0.9rem",
  };
  const inputWrapper = { position: "relative", display: "flex", alignItems: "center" };
  const iconStyle = { position: "absolute", left: "12px", color: "#94a3b8" };
  const inputStyle = (hasError) => ({
    width: "100%",
    padding: "0.7rem 0.7rem 0.7rem 2.5rem",
    borderRadius: "12px",
    border: `1px solid ${hasError ? "#ef4444" : "#e2e8f0"}`,
    outline: "none",
    fontSize: "0.9rem",
    transition: "all 0.2s",
    backgroundColor: "#fff",
  });
  const textareaStyle = (hasError) => ({
    width: "100%",
    padding: "0.7rem",
    borderRadius: "12px",
    border: `1px solid ${hasError ? "#ef4444" : "#e2e8f0"}`,
    outline: "none",
    fontSize: "0.9rem",
    fontFamily: "inherit",
    resize: "vertical",
  });
  const selectStyle = (hasError) => ({
    width: "100%",
    padding: "0.7rem 0.7rem 0.7rem 2.5rem",
    borderRadius: "12px",
    border: `1px solid ${hasError ? "#ef4444" : "#e2e8f0"}`,
    outline: "none",
    fontSize: "0.9rem",
    backgroundColor: "#fff",
    cursor: "pointer",
  });
  const errorText = { color: "#ef4444", fontSize: "0.75rem", marginTop: "0.25rem" };
  const buttonGroup = { display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: "1.5rem" };
  const submitButton = {
    backgroundColor: "#f59e0b",
    border: "none",
    borderRadius: "40px",
    padding: "0.7rem 1.5rem",
    color: "white",
    fontWeight: "600",
    fontSize: "0.9rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    transition: "all 0.2s",
    opacity: isSubmitting ? 0.7 : 1,
  };
  const cancelButton = {
    backgroundColor: "transparent",
    border: "1px solid #e2e8f0",
    borderRadius: "40px",
    padding: "0.7rem 1.5rem",
    color: "#475569",
    fontWeight: "500",
    cursor: "pointer",
    transition: "all 0.2s",
  };
  const successMessage = {
    backgroundColor: "#dcfce7",
    color: "#166534",
    padding: "0.75rem",
    borderRadius: "12px",
    marginBottom: "1rem",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  };

  return (
    <div style={formContainer}>
      <div style={title}>
        <FiTag />
        <span>{isEditing ? "Modifier la commande" : "Nouvelle commande"}</span>
      </div>

      {success && (
        <div style={successMessage}>
          <FiCheckCircle />
          <span>Commande enregistrée avec succès !</span>
        </div>
      )}
      {errors.submit && <div style={errorText}>{errors.submit}</div>}

      <form onSubmit={handleSubmit}>
        {/* Client : nom (optionnel) */}
        <div style={formGroup}>
          <label style={label}>Nom du client (optionnel)</label>
          <div style={inputWrapper}>
            <FiUser style={iconStyle} />
            <input
              type="text"
              name="name"
              placeholder="Nom complet"
              value={formData.name}
              onChange={handleChange}
              style={inputStyle(errors.name)}
            />
          </div>
        </div>

        {/* Téléphone (obligatoire) */}
        <div style={formGroup}>
          <label style={label}>Téléphone *</label>
          <div style={inputWrapper}>
            <FiPhone style={iconStyle} />
            <input
              type="tel"
              name="phone"
              placeholder="+216 XX XXX XXX"
              value={formData.phone}
              onChange={handleChange}
              style={inputStyle(errors.phone)}
            />
          </div>
          {errors.phone && <div style={errorText}>{errors.phone}</div>}
        </div>

        {/* Adresse (optionnel) */}
        <div style={formGroup}>
          <label style={label}>Adresse (optionnel)</label>
          <div style={inputWrapper}>
            <FiMapPin style={iconStyle} />
            <input
              type="text"
              name="adresse"
              placeholder="Adresse complète"
              value={formData.adresse}
              onChange={handleChange}
              style={inputStyle(errors.adresse)}
            />
          </div>
        </div>

        {/* Type de marbre */}
        <div style={formGroup}>
          <label style={label}>Type de marbre *</label>
          <div style={inputWrapper}>
            <FiTag style={iconStyle} />
            <input
              type="text"
              name="typeMarbre"
              placeholder="Ex: Blanc Carrare, Noir Galaxy"
              value={formData.typeMarbre}
              onChange={handleChange}
              style={inputStyle(errors.typeMarbre)}
            />
          </div>
          {errors.typeMarbre && <div style={errorText}>{errors.typeMarbre}</div>}
        </div>

        {/* Dimensions */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <div style={formGroup}>
            <label style={label}>Longueur (cm) *</label>
            <div style={inputWrapper}>
              <FiRuler style={iconStyle} />
              <input
                type="number"
                name="longueur"
                placeholder="300"
                step="0.1"
                value={formData.longueur}
                onChange={handleChange}
                style={inputStyle(errors.longueur)}
              />
            </div>
            {errors.longueur && <div style={errorText}>{errors.longueur}</div>}
          </div>
          <div style={formGroup}>
            <label style={label}>Largeur (cm) *</label>
            <div style={inputWrapper}>
              <FiRuler style={iconStyle} />
              <input
                type="number"
                name="largeur"
                placeholder="180"
                step="0.1"
                value={formData.largeur}
                onChange={handleChange}
                style={inputStyle(errors.largeur)}
              />
            </div>
            {errors.largeur && <div style={errorText}>{errors.largeur}</div>}
          </div>
        </div>

        {/* Prix unitaire */}
        <div style={formGroup}>
          <label style={label}>Prix unitaire (DT/m²) *</label>
          <div style={inputWrapper}>
            <FiDollarSign style={iconStyle} />
            <input
              type="number"
              name="prix"
              placeholder="0.00"
              step="0.01"
              value={formData.prix}
              onChange={handleChange}
              style={inputStyle(errors.prix)}
            />
          </div>
          {errors.prix && <div style={errorText}>{errors.prix}</div>}
        </div>

        {/* Date de livraison */}
        <div style={formGroup}>
          <label style={label}>Date de livraison prévue</label>
          <div style={inputWrapper}>
            <FiCalendar style={iconStyle} />
            <input
              type="date"
              name="dateLivraison"
              value={formData.dateLivraison}
              onChange={handleChange}
              style={inputStyle(errors.dateLivraison)}
            />
          </div>
        </div>

        {/* Statut d'avancement */}
        <div style={formGroup}>
          <label style={label}>Statut d'avancement</label>
          <div style={inputWrapper}>
            <FiTag style={iconStyle} />
            <select
              name="statutAvancement"
              value={formData.statutAvancement}
              onChange={handleChange}
              style={selectStyle(errors.statutAvancement)}
            >
              <option value="en_attente">En attente</option>
              <option value="mesure">Mesure</option>
              <option value="fabrication">Fabrication</option>
              <option value="transport">Transport</option>
              <option value="installation">Installation</option>
              <option value="terminee">Terminée</option>
            </select>
          </div>
        </div>

        {/* Notes */}
        <div style={formGroup}>
          <label style={label}>Notes (optionnel)</label>
          <textarea
            name="notes"
            rows="3"
            placeholder="Informations complémentaires..."
            value={formData.notes}
            onChange={handleChange}
            style={textareaStyle(errors.notes)}
          />
        </div>

        <div style={buttonGroup}>
          <button type="button" style={cancelButton} onClick={onCancel}>
            Annuler
          </button>
          <button type="submit" style={submitButton} disabled={isSubmitting}>
            {isSubmitting ? <FiLoader style={{ animation: "spin 1s linear infinite" }} /> : <FiCheckCircle />}
            {isSubmitting ? "Enregistrement..." : isEditing ? "Mettre à jour" : "Enregistrer"}
          </button>
        </div>
      </form>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input:focus, select:focus, textarea:focus {
          border-color: #f59e0b !important;
          box-shadow: 0 0 0 2px rgba(245,158,11,0.2);
        }
        button:hover:not(:disabled) {
          transform: translateY(-1px);
        }
      `}</style>
    </div>
  );
}