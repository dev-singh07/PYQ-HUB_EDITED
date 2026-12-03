// src/components/ui/ConfirmModal.jsx
import Modal from './Modal.jsx';
import Button from './Button.jsx';

const ConfirmModal = ({
  open,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
}) => (
  <Modal open={open} onClose={onClose} title={title} maxWidth="sm:max-w-md">
    {description && <p className="text-sm leading-relaxed text-stone-600">{description}</p>}
    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button variant="secondary" onClick={onClose} disabled={loading} className="w-full sm:w-auto">
        {cancelLabel}
      </Button>
      <Button variant={variant} onClick={onConfirm} loading={loading} className="w-full sm:w-auto">
        {confirmLabel}
      </Button>
    </div>
  </Modal>
);

export default ConfirmModal;
