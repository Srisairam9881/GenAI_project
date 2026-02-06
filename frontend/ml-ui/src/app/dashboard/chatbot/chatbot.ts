import { Component, ViewChild, ElementRef } from '@angular/core';
import { MlService } from '../../services/ml.service';

interface ChatMessage {
  text: string;
  sender: 'user' | 'bot';
}

@Component({
  selector: 'app-chatbot',
  standalone:false,
  templateUrl: './chatbot.html',
  styleUrls: ['./chatbot.css']
})
export class Chatbot {
  isOpen = false;
  question = '';
  messages: ChatMessage[] = [];
  isLoading = false; // New: prevent multiple sends

  @ViewChild('chatBody') chatBody!: ElementRef<HTMLDivElement>;

  constructor(private ml: MlService) {}

  toggle() {
    this.isOpen = !this.isOpen;
    setTimeout(() => this.scrollToBottom(), 0);
  }

  sendMessage() {
    const trimmedQuestion = this.question.trim();
    if (!trimmedQuestion || this.isLoading) return;

    this.isLoading = true;

    // User message
    this.messages.push({
      text: trimmedQuestion,
      sender: 'user'
    });

    this.question = '';

    // Bot placeholder
    const botMsg: ChatMessage = { text: '🤖 Typing...', sender: 'bot' };
    this.messages.push(botMsg);
    this.scrollToBottom();

    this.ml.chat(trimmedQuestion).subscribe({
      next: (res) => {
        botMsg.text = res.answer;
        this.isLoading = false;
        this.scrollToBottom();
      },
      error: () => {
        botMsg.text = '❌ Server error. Please try again.';
        this.isLoading = false;
        this.scrollToBottom();
      }
    });
  }

  private scrollToBottom() {
    if (!this.chatBody) return;
    const el = this.chatBody.nativeElement;
    el.scrollTop = el.scrollHeight;
  }
}
