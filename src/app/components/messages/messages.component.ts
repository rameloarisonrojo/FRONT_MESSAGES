import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Message, MessageService } from "../../services/message.service";
import { debounceTime, Subject } from "rxjs";

@Component({
  selector: 'app-messages',
  imports: [CommonModule, FormsModule],
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css']
})
export class MessagesComponent implements OnInit {
  messages: Message[] = [];
  newText = '';
  editingId: number | null = null;
  editingText = '';
  errorMessage = '';
  loading = false;
  searchText = '';
  currentPage = 1;
  pageSize = 5;
  sortKey: 'id' | 'text' = 'id';
  sortOrder: 'asc' | 'desc' = 'asc';
  filter: 'all' | 'done' | 'not-done' = 'all';
  searchId: number | null = null;
  searchTextChanged$ = new Subject<string>();

  constructor(
    private messageService: MessageService
  ){}

  ngOnInit(): void {
      this.loadMessages();

      this.searchTextChanged$
      .pipe(debounceTime(300))
      .subscribe((value) => {
        this.searchText = value;
        this.currentPage = 1;
      });
  }

  onSearchTextChange(value: string) {
    this.searchTextChanged$.next(value);
  }

  get totalMessages() {
    return this.messages.length;
  }

  get totalDone() {
    return this.messages.filter(m => m.done).length;
  }

  get totalNotDone() {
    return this.messages.filter(m => !m.done).length;
  }

  get totalPages() {
    const total = this.messages.filter(msg => {
      if(this.filter === 'done') return msg.done;
      if(this.filter === 'not-done') return !msg.done;
      return true;
    }).filter(msg =>
      msg.text.toLowerCase().includes(this.searchText.toLowerCase())).length;

    return Math.ceil(total / this.pageSize);  
  }

  get filteredMessages(): Message[] {
    let filtered = [...this.messages];

    if(this.filter === 'done'){
      filtered = filtered.filter(m => m.done);
    } else if (this.filter === 'not-done') {
      filtered = filtered.filter(m => !m.done);
    }

    if(this.searchId !== null && this.searchId !== undefined) {
      filtered = filtered.filter(m => m.id === this.searchId);
    }

    if(this.searchText && this.searchText.trim() !== '') {
      const lower = this.searchText.toLowerCase();
      filtered = filtered.filter(m => m.text.toLowerCase().includes(lower));
    }

    filtered.sort((a, b) => {
      const aVal = a[this.sortKey];
      const bVal = b[this.sortKey];
      return this.sortOrder === 'asc'
        ? aVal < bVal ? -1 : aVal > bVal ? 1 : 0
        : aVal > bVal ? -1 : aVal < bVal ? 1 : 0;
    });


    const startIndex = (this.currentPage - 1) * this.pageSize;
    return filtered.slice(startIndex, startIndex + this.pageSize);
  }

  get visibleCount() {
    return this.filteredMessages.length;
  }

  toggleDone(message: Message) {
    this.messageService.updateMessage(message.id, message.text, message.done)
    .subscribe({
      next: () => {
        this.errorMessage = '';
      },
      error: err => {
        this.errorMessage = 'Echec lors de la mise à jour du statut';
      }
    });
  }

  loadMessages() {
    this.loading = true;
    this.messageService.getMessages()
    .subscribe({
      next: data => {
        this.messages = data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = "Impossible de charger les messages (serveur indisponible)";
        this.loading = false;
      }
    });
  }

  addMessage() {
    if(!this.newText.trim()) return;
    this.messageService.addMessage(this.newText)
    .subscribe({
      next: msg => {
        this.messages.push(msg);
        this.newText = '';
        this.errorMessage = '';
      },
      error: err => {
        this.errorMessage = "Erreur lors de l'ajout du message";
      }
    });
  }

  startEditing(message: Message) {
    this.editingId = message.id;
    this.editingText = message.text;
}

  confirmUpdate(id: number) {
    this.messageService.updateMessage(id, this.editingText).subscribe({
      next: () => {
        const msg = this.messages.find(m => m.id === id);
        if (msg) msg.text = this.editingText;
        this.editingId = null;
        this.editingText = '';
        this.errorMessage = '';
      },
      error: err => {
        this.errorMessage = "Impossible de modifier le message";
      }
    });
  }

  deleteMessage(id: number) {
    const confirmation = confirm("Es-tu sûr de vouloir supprimer ce message ?");
    if(!confirmation) return;
    this.messageService.deleteMessage(id)
    .subscribe({
      next: () => {
        this.messages = this.messages.filter(m => m.id !== id);
        this.errorMessage = '';
      },
      error: err => {
        this.errorMessage = "Impossible de supprimer le message";
      }
    });
  }

  deleteAllMessages() {
    const confirmation = confirm('Tous vos messages vont être supprimer définitivement . Voulez-vous vraiment tous les supprimer ?');
    if(!confirmation) return;
    this.messageService.deleteAllMessages().subscribe(() => {
      this.messages = [];
    });
  }
}