import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

const CHAMPS = 'nom, prenoms, sexe, age, classe_scolaire, lieu_habitation, parent1_nom, parent1_tel, parent2_nom, parent2_tel'

export default function ModifierEnfant() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(null) // null = chargement en cours
  const [introuvable, setIntrouvable] = useState(false)
  const [enregistrement, setEnregistrement] = useState(false)
  const [suppression, setSuppression] = useState(false)
  const [confirmer, setConfirmer] = useState(false)
  const [erreur, setErreur] = useState('')

  useEffect(() => {
    async function charger() {
      const { data } = await supabase.from('enfants').select(CHAMPS).eq('id', id).maybeSingle()
      if (!data) {
        setIntrouvable(true)
        return
      }
      setForm({
        nom: data.nom || '',
        prenoms: data.prenoms || '',
        sexe: data.sexe || 'F',
        age: data.age != null ? String(data.age) : '',
        classe_scolaire: data.classe_scolaire || '',
        lieu_habitation: data.lieu_habitation || '',
        parent1_nom: data.parent1_nom || '',
        parent1_tel: data.parent1_tel || '',
        parent2_nom: data.parent2_nom || '',
        parent2_tel: data.parent2_tel || '',
      })
    }
    charger()
  }, [id])

  async function enregistrer(e) {
    e.preventDefault()
    setErreur('')
    setEnregistrement(true)
    const { data, error } = await supabase
      .from('enfants')
      .update({
        nom: form.nom,
        prenoms: form.prenoms,
        sexe: form.sexe,
        age: form.age ? parseInt(form.age, 10) : null,
        classe_scolaire: form.classe_scolaire || null,
        lieu_habitation: form.lieu_habitation || null,
        parent1_nom: form.parent1_nom || null,
        parent1_tel: form.parent1_tel || null,
        parent2_nom: form.parent2_nom || null,
        parent2_tel: form.parent2_tel || null,
      })
      .eq('id', id)
      .select('id')
    setEnregistrement(false)
    if (error) {
      setErreur("Modification impossible. Vérifie les informations saisies (l'âge doit être entre 0 et 25 ans).")
      return
    }
    if (!data || data.length === 0) {
      setErreur("Modification refusée : tu n'as pas accès à cet enfant.")
      return
    }
    navigate('/enfants')
  }

  async function supprimer() {
    setErreur('')
    setSuppression(true)
    const { data, error } = await supabase.from('enfants').delete().eq('id', id).select('id')
    setSuppression(false)
    if (error || !data || data.length === 0) {
      setConfirmer(false)
      setErreur("Suppression impossible. Si le problème continue, préviens le directeur.")
      return
    }
    navigate('/enfants')
  }

  const entete = (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <Link to="/enfants" style={{ fontSize: 20, color: 'var(--accent)' }}>←</Link>
      <h1 style={{ fontSize: 18 }}>Modifier la fiche</h1>
    </div>
  )

  if (introuvable) {
    return (
      <div className="page" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {entete}
        <div className="card" style={{ fontSize: 14, color: 'var(--muted)' }}>
          Cette fiche est introuvable. L'enfant a peut-être été supprimé.
        </div>
      </div>
    )
  }

  if (form === null) {
    return <div className="page"><div style={{ color: 'var(--muted)' }}>Chargement…</div></div>
  }

  const maj = (cle, valeur) => setForm({ ...form, [cle]: valeur })
  const titreSection = { fontSize: 12, fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase' }

  return (
    <div className="page" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {entete}

      <form onSubmit={enregistrer} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={titreSection}>Informations personnelles</div>
          <div><label>Nom</label><input required value={form.nom} onChange={(e) => maj('nom', e.target.value)} /></div>
          <div><label>Prénoms</label><input required value={form.prenoms} onChange={(e) => maj('prenoms', e.target.value)} /></div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label>Sexe</label>
              <select value={form.sexe} onChange={(e) => maj('sexe', e.target.value)}>
                <option value="F">Fille</option>
                <option value="M">Garçon</option>
              </select>
            </div>
            <div style={{ flex: 1 }}><label>Âge</label><input type="number" value={form.age} onChange={(e) => maj('age', e.target.value)} /></div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={titreSection}>Informations scolaires</div>
          <div><label>Classe scolaire</label><input value={form.classe_scolaire} onChange={(e) => maj('classe_scolaire', e.target.value)} /></div>
          <div><label>Lieu d'habitation</label><input value={form.lieu_habitation} onChange={(e) => maj('lieu_habitation', e.target.value)} /></div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={titreSection}>Parents</div>
          <div><label>Nom du parent 1</label><input value={form.parent1_nom} onChange={(e) => maj('parent1_nom', e.target.value)} /></div>
          <div><label>Téléphone parent 1</label><input value={form.parent1_tel} onChange={(e) => maj('parent1_tel', e.target.value)} placeholder="+225..." /></div>
          <div><label>Nom du parent 2 (optionnel)</label><input value={form.parent2_nom} onChange={(e) => maj('parent2_nom', e.target.value)} /></div>
          <div><label>Téléphone parent 2 (optionnel)</label><input value={form.parent2_tel} onChange={(e) => maj('parent2_tel', e.target.value)} /></div>
        </div>

        {erreur && <div style={{ color: 'var(--danger)', fontSize: 13 }}>{erreur}</div>}
        <button className="btn-primary" type="submit" disabled={enregistrement || suppression}>
          {enregistrement ? 'Enregistrement…' : 'Enregistrer les modifications'}
        </button>
      </form>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12, borderColor: confirmer ? 'var(--danger)' : 'var(--border)' }}>
        {!confirmer ? (
          <button
            type="button"
            className="btn-outline"
            style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
            onClick={() => setConfirmer(true)}
          >
            Supprimer cet enfant
          </button>
        ) : (
          <>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--danger)' }}>
              Supprimer définitivement {form.prenoms} {form.nom} ?
            </div>
            <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.45 }}>
              Sa fiche et tout son historique de présence seront effacés, y compris des rapports passés. Cette action est irréversible.
            </div>
            <button
              type="button"
              className="btn-primary"
              style={{ background: 'var(--danger)' }}
              disabled={suppression}
              onClick={supprimer}
            >
              {suppression ? 'Suppression…' : 'Oui, supprimer définitivement'}
            </button>
            <button type="button" className="btn-outline" disabled={suppression} onClick={() => setConfirmer(false)}>Annuler</button>
          </>
        )}
      </div>
    </div>
  )
}
