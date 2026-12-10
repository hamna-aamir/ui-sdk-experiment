# Tester notes

## none · 2026-12-10
Contacts page (contacts.html)
- New page. Try search, both filters, sorting, pages, add, edit, delete (one and several) and changing the status of several contacts, with the mouse and with the keyboard only.
- Type 31 Feb or tomorrow as Last contacted: it should be refused. Pick a date from the calendar, then switch to another app: the calendar should close.
- Reload the page: your changes should still be there.

Contacts page, second version (sdkcontacts.html)
- New page that should look and behave like the first. Try the same tasks, with the mouse and with the keyboard only.
- Type 31 Feb or tomorrow as Last contacted: it should be refused. Pick a date from the calendar, then switch to another app: the calendar should close.
- Ask an assistant to delete a contact: you should be asked first, and "Don’t allow" should keep the contact.
- Known: opening a Status or Owner list with the mouse moves focus onto the list itself; keys and Escape still work.
