import React, { useState } from 'react';
import { BookPlus, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { CATEGORY_META } from '../data/eventos';
import {
  CardEntryType,
  GameCard,
  GameCategory,
  SinCensuraKind,
} from '../types/game';
import { ConfirmModal } from './ConfirmModal';

interface MisCartasScreenProps {
  customCards: GameCard[];
  onAddCard: (card: GameCard) => void;
  onUpdateCard: (card: GameCard) => void;
  onDeleteCard: (id: string) => void;
}

export const MisCartasScreen: React.FC<MisCartasScreenProps> = ({
  customCards,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [cardType, setCardType] = useState<CardEntryType>('pregunta');
  const [category, setCategory] = useState<GameCategory>('verdad');
  const [sinCensuraKind, setSinCensuraKind] =
    useState<SinCensuraKind>('CONFESIÓN');
  const [text, setText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState<GameCategory | 'all'>('all');
  const [pendingDelete, setPendingDelete] = useState<GameCard | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setText('');
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < 6) {
      setErrorMsg('Escribe una pregunta o reto de al menos 6 caracteres.');
      return;
    }

    if (editingId) {
      onUpdateCard({
        id: editingId,
        category,
        cardType,
        text: trimmed,
        isCustom: true,
        ...(category === 'sin_censura' ? { sinCensuraKind } : {}),
      });
      setSavedNotice('Carta actualizada y guardada.');
      resetForm();
    } else {
      const newCard: GameCard = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category,
        cardType,
        text: trimmed,
        isCustom: true,
        ...(category === 'sin_censura' ? { sinCensuraKind } : {}),
      };
      onAddCard(newCard);
      setSavedNotice('Carta guardada en tu dispositivo.');
      setText('');
      setErrorMsg(null);
    }

    setTimeout(() => setSavedNotice(null), 2200);
  };

  const handleStartEdit = (card: GameCard) => {
    setEditingId(card.id);
    setCategory(card.category);
    setCardType(
      card.cardType ?? (card.category === 'reto' ? 'reto' : 'pregunta')
    );
    setSinCensuraKind(card.sinCensuraKind ?? 'CONFESIÓN');
    setText(card.text);
    setErrorMsg(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const visibleCards =
    filterCat === 'all'
      ? customCards
      : customCards.filter((c) => c.category === filterCat);

  const categoryName = (cat: GameCategory) =>
    CATEGORY_META.find((c) => c.id === cat)?.label ?? cat;

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
          Mis cartas personalizadas
        </h2>
        <p className="text-sm text-[#c2aab6] mt-1">
          Crea, edita y guarda tus propias preguntas y retos. Permanecen
          guardadas localmente incluso sin conexión y se integran en cada
          categoría y en el tablero.
        </p>
      </div>

      {/* Creator / Editor Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl bg-[#140914] border border-rose-500/25 p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-rose-200">
            {editingId ? 'Editando carta guardada' : 'Crear nueva carta'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[40px] px-3 py-1 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
            >
              <X size={14} />
              <span>Cancelar edición</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="block text-xs font-medium text-[#d4bcc8] mb-1.5">
              Tipo de carta
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'pregunta', label: 'Pregunta' },
                  { id: 'reto', label: 'Reto' },
                ] as { id: CardEntryType; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setCardType(opt.id);
                    if (opt.id === 'reto' && category === 'verdad') {
                      setCategory('reto');
                    } else if (opt.id === 'pregunta' && category === 'reto') {
                      setCategory('verdad');
                    }
                  }}
                  className={`min-h-[48px] px-4 py-2 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${
                    cardType === opt.id
                      ? 'bg-rose-600 border-rose-500 text-white'
                      : 'bg-[#09050A] border-white/15 text-[#c2aab6]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="custom-category"
              className="block text-xs font-medium text-[#d4bcc8] mb-1.5"
            >
              Categoría
            </label>
            <select
              id="custom-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as GameCategory)}
              className="w-full min-h-[48px] px-3.5 rounded-xl bg-[#09050A] border border-white/15 text-white text-base sm:text-sm focus:border-rose-500 focus:outline-none"
            >
              {CATEGORY_META.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {category === 'sin_censura' && (
          <div>
            <span className="block text-xs font-medium text-[#d4bcc8] mb-1.5">
              Formato en Sin Censura
            </span>
            <div className="flex gap-2">
              {(['CONFESIÓN', 'RETO'] as SinCensuraKind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setSinCensuraKind(kind)}
                  className={`min-h-[48px] px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                    sinCensuraKind === kind
                      ? 'bg-rose-600 border-rose-500 text-white'
                      : 'bg-[#09050A] border-white/15 text-[#c2aab6]'
                  }`}
                >
                  {kind}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="custom-card-text"
            className="block text-xs font-medium text-[#d4bcc8] mb-1.5"
          >
            Texto de la {cardType === 'reto' ? 'acción o reto' : 'pregunta o confesión'}
          </label>
          <textarea
            id="custom-card-text"
            rows={3}
            maxLength={240}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder={
              category === 'yo_nunca'
                ? 'Ej. Yo nunca he...'
                : category === 'quien_probable'
                  ? 'Ej. ¿Quién es más probable que...'
                  : cardType === 'reto'
                    ? 'Escribe el desafío consentido para la pareja...'
                    : 'Escribe la pregunta íntima sin filtros...'
            }
            className="w-full p-3.5 rounded-xl bg-[#09050A] border border-white/15 text-white text-base sm:text-sm focus:border-rose-500 focus:outline-none resize-none"
          />
        </div>

        {errorMsg && (
          <p className="text-xs text-rose-300 font-medium">{errorMsg}</p>
        )}

        {savedNotice && (
          <p className="text-xs text-emerald-300 font-medium inline-flex items-center gap-1.5">
            <Check size={14} />
            <span>{savedNotice}</span>
          </p>
        )}

        <button
          type="submit"
          className="w-full sm:w-auto min-h-[50px] px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-[#9f1239] hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {editingId ? <Check size={18} /> : <Plus size={18} />}
          <span>{editingId ? 'Guardar cambios' : 'Guardar carta'}</span>
        </button>
      </form>

      {/* Custom Cards List */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-white">
            Cartas guardadas ({customCards.length})
          </h3>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCat('all')}
              className={`min-h-[42px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                filterCat === 'all'
                  ? 'bg-rose-600 text-white'
                  : 'bg-[#140914] text-[#c2aab6] border border-white/10'
              }`}
            >
              Todas
            </button>
            {CATEGORY_META.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilterCat(cat.id)}
                className={`min-h-[42px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  filterCat === cat.id
                    ? 'bg-rose-600 text-white'
                    : 'bg-[#140914] text-[#c2aab6] border border-white/10'
                }`}
              >
                {cat.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {visibleCards.length === 0 ? (
          <div className="rounded-2xl bg-[#140914] border border-white/10 p-8 text-center">
            <BookPlus size={28} className="mx-auto text-rose-400/70 mb-2" />
            <p className="text-sm text-[#c2aab6]">
              Aún no han creado cartas personalizadas en esta categoría.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleCards.map((card) => (
              <div
                key={card.id}
                className="rounded-2xl bg-[#140914] border border-white/10 p-4 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-rose-300 mb-1.5">
                    <span>{categoryName(card.category)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {card.cardType === 'reto' ? 'Reto' : 'Pregunta'}
                    </span>
                    {card.sinCensuraKind && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{card.sinCensuraKind}</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-white leading-relaxed">
                    {card.text}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Editar carta: ${card.text}`}
                    onClick={() => handleStartEdit(card)}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 hover:bg-white/15 text-[#d7c0cb] hover:text-white flex items-center justify-center cursor-pointer"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar carta: ${card.text}`}
                    onClick={() => setPendingDelete(card)}
                    className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 hover:bg-rose-950 text-[#c2aab6] hover:text-rose-200 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={pendingDelete !== null}
        title="Eliminar carta"
        message={`¿Seguro que desean eliminar esta carta personalizada? "${pendingDelete?.text ?? ''}"`}
        confirmLabel="Eliminar"
        onConfirm={() => {
          if (pendingDelete) {
            if (editingId === pendingDelete.id) resetForm();
            onDeleteCard(pendingDelete.id);
            setPendingDelete(null);
          }
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
