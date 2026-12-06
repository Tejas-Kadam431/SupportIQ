// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { OwnTicketActions } from './OwnTicketActions';
import type { TicketDetails } from './ticketsApi';
const { edit, remove, navigate } = vi.hoisted(() => ({ edit: vi.fn(), remove: vi.fn(), navigate: vi.fn() }));
vi.mock('./ticketsApi', () => ({ useEditOwnTicketMutation: () => [edit, {isLoading:false}], useDeleteOwnTicketMutation: () => [remove, {isLoading:false}] }));
vi.mock('react-router-dom', () => ({useNavigate:()=>navigate}));
const ticket = {id:'ticket',title:'Original title',description:'Original description',priority:'LOW',updatedAt:'2026-12-06T00:00:00.000Z',canManageOwnTicket:true} as TicketDetails;
afterEach(()=>{cleanup();vi.resetAllMocks();});
test('editing carries the observed version and announces success', async ()=>{
  edit.mockReturnValue({unwrap:()=>Promise.resolve({})});
  render(<OwnTicketActions ticket={ticket}/>);
  fireEvent.click(screen.getByText('Edit ticket'));
  fireEvent.change(screen.getByLabelText('Title'),{target:{value:'Corrected title'}});
  fireEvent.click(screen.getByText('Save changes'));
  await waitFor(()=>expect(edit).toHaveBeenCalledWith(expect.objectContaining({ticketId:'ticket',title:'Corrected title',updatedAt:ticket.updatedAt})));
  expect((await screen.findByRole('status')).textContent).toContain('Ticket updated successfully');
});
test('delete requires confirmation and returns to the queue',async()=>{
  remove.mockReturnValue({unwrap:()=>Promise.resolve({})});
  render(<OwnTicketActions ticket={ticket}/>);
  fireEvent.click(screen.getByText('Delete ticket'));
  expect(remove).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Cancel'));
  expect(remove).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText('Delete ticket'));
  fireEvent.click(screen.getByText('Confirm delete'));
  await waitFor(()=>expect(navigate).toHaveBeenCalledWith('/tickets',{state:{message:'Ticket deleted successfully.'}}));
});
test('failed edits preserve input and show the failure',async()=>{
  edit.mockReturnValue({unwrap:()=>Promise.reject({status:409,data:{message:'Ticket changed. Refresh and try again.'}})});
  render(<OwnTicketActions ticket={ticket}/>);
  fireEvent.click(screen.getByText('Edit ticket'));
  fireEvent.change(screen.getByLabelText('Title'),{target:{value:'My correction'}});
  fireEvent.click(screen.getByText('Save changes'));
  expect((await screen.findByRole('alert')).textContent).toContain('Ticket changed');
  expect((screen.getByLabelText('Title') as HTMLInputElement).value).toBe('My correction');
});
test('unauthorized or non-open ticket has no mutation controls',()=>{
  render(<OwnTicketActions ticket={{...ticket,canManageOwnTicket:false}}/>);
  expect(screen.queryByText('Edit ticket')).toBeNull();
  expect(screen.queryByText('Delete ticket')).toBeNull();
});

test('an edit retains its opening version when background data refreshes',async()=>{
  edit.mockReturnValue({unwrap:()=>Promise.resolve({})});
  const view=render(<OwnTicketActions ticket={ticket}/>);
  fireEvent.click(screen.getByText('Edit ticket'));
  view.rerender(<OwnTicketActions ticket={{...ticket,updatedAt:'2026-12-06T01:00:00.000Z'}}/>);
  fireEvent.click(screen.getByText('Save changes'));
  await waitFor(()=>expect(edit).toHaveBeenCalledWith(expect.objectContaining({updatedAt:ticket.updatedAt})));
});
