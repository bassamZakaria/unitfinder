import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { registerInterest, type Unit } from "../api/client";
import { useI18n } from "../i18n";

type Props = {
  unit: Unit;
  onClose: () => void;
};

export const InterestDialog = ({ unit, onClose }: Props) => {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState({ name: "", phone: "", email: "" });

  const mutation = useMutation({
    mutationFn: () =>
      registerInterest(unit.id, {
        name: form.name,
        phone: form.phone,
        email: form.email || null,
      }),
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    // jsdom lacks showModal; fall back to the open attribute.
    if (dialog?.showModal) dialog.showModal();
    else dialog?.setAttribute("open", "");
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!mutation.isPending) mutation.mutate();
  };

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value }),
  });

  return (
    <dialog ref={dialogRef} onClose={onClose} aria-labelledby="interest-title">
      <h2 id="interest-title">
        {unit.code} · {unit.project}
      </h2>

      {mutation.isSuccess ? (
        <>
          <p role="status">{mutation.data.alreadyRegistered ? t.alreadySent : t.sent}</p>
          <button type="button" onClick={onClose}>
            OK
          </button>
        </>
      ) : (
        <form onSubmit={submit}>
          <label>
            {t.name}
            <input required minLength={2} autoComplete="name" {...field("name")} />
          </label>
          <label>
            {t.phone}
            <input
              required
              type="tel"
              dir="ltr"
              pattern="\+?\d{8,15}"
              placeholder="+201001234567"
              autoComplete="tel"
              {...field("phone")}
            />
          </label>
          <label>
            {t.email}
            <input type="email" dir="ltr" autoComplete="email" {...field("email")} />
          </label>
          {mutation.isError && <p role="alert">{mutation.error.message}</p>}
          <div className="actions">
            <button type="button" className="ghost" onClick={onClose}>
              {t.cancel}
            </button>
            <button type="submit" disabled={mutation.isPending}>
              {t.send}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
};
