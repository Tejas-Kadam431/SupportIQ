import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { type TicketDetails, type TicketPriority, useEditOwnTicketMutation, useDeleteOwnTicketMutation } from "./ticketsApi";
import { getApiErrorMessage } from "../../utils/getApiErrorMessage";
export function OwnTicketActions({ ticket }: { ticket: TicketDetails }) {
  const navigate = useNavigate();
  const [edit, { isLoading: saving }] = useEditOwnTicketMutation();
  const [remove, { isLoading: deleting }] = useDeleteOwnTicketMutation();
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description);
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);
  const [observedVersion, setObservedVersion] = useState(ticket.updatedAt);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const busy = saving || deleting;
  if (!ticket.canManageOwnTicket) return null;
  async function submit() {
    setError(""); setSuccess("");
    try {
      if (mode === "delete") {
        await remove({ ticketId: ticket.id, updatedAt: observedVersion }).unwrap();
        navigate("/tickets", { state: { message: "Ticket deleted successfully." } });
      } else {
        await edit({ ticketId: ticket.id, title, description, priority, updatedAt: observedVersion }).unwrap();
        setMode("view"); setSuccess("Ticket updated successfully.");
      }
    } catch (e) { setError(getApiErrorMessage(e, "Could not save your change. Refresh and try again.")); }
  }
  return <section className="siq-card siq-card-padding">
    <h2>Manage your open ticket</h2>
    {error && <p role="alert">{error}</p>}
    {success && <p role="status">{success}</p>}
    {mode === "view" ? <div className="ticket-toolbar">
      <button className="siq-button" onClick={() => { setObservedVersion(ticket.updatedAt); setTitle(ticket.title); setDescription(ticket.description); setPriority(ticket.priority); setMode("edit"); setError(""); }}>Edit ticket</button>
      <button className="siq-button" onClick={() => { setObservedVersion(ticket.updatedAt); setMode("delete"); setError(""); }}>Delete ticket</button>
    </div> : mode === "edit" ? <form onSubmit={e => { e.preventDefault(); void submit(); }}>
      <div className="ticket-field"><label htmlFor="edit-title">Title</label><input id="edit-title" required minLength={3} maxLength={140} value={title} onChange={e => setTitle(e.target.value)} /></div>
      <div className="ticket-field"><label htmlFor="edit-description">Description</label><textarea id="edit-description" required minLength={5} maxLength={20000} value={description} onChange={e => setDescription(e.target.value)} /></div>
      <div className="ticket-field"><label htmlFor="edit-priority">Priority</label><select id="edit-priority" value={priority} onChange={e => setPriority(e.target.value as TicketPriority)}>{["LOW", "MEDIUM", "HIGH", "URGENT"].map(p => <option key={p}>{p}</option>)}</select></div>
      <button className="siq-button" disabled={busy}>Save changes</button>
      <button className="siq-button" type="button" disabled={busy} onClick={() => setMode("view")}>Cancel</button>
    </form> : <div role="group" aria-label="Confirm ticket deletion">
      <p>Delete this ticket from the active queue? Its audit history is retained. You cannot undo this action here.</p>
      <button className="siq-button" disabled={busy} onClick={() => void submit()}>Confirm delete</button>
      <button className="siq-button" disabled={busy} onClick={() => setMode("view")}>Cancel</button>
    </div>}
  </section>;
}
