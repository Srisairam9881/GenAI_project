import { ChangeDetectorRef, Component } from '@angular/core';
import { MlService, ProfileResponse } from '../../services/ml.service';

@Component({
  selector: 'app-data-cleaning-process',
  standalone: false,
  templateUrl: './data-cleaning-process.html',
  styleUrl: './data-cleaning-process.css',
})
export class DataCleaningProcess {

  profile: ProfileResponse | null = null;
  columns: string[] = [];
  automl: any = null;
  report: string[] = [];

  loadingProfile = false;
  loadingClean = false;
  loadingAutoML = false;
  loadingChat = false;

  constructor(
    private ml: MlService,
    private cdr: ChangeDetectorRef
  ) {}

  // ================= UPLOAD =================
  upload(e: any) {
    const file: File = e.target.files[0];
    if (!file) return;

    this.reset(true);
    this.loadingProfile = true;

    this.ml.upload(file).subscribe({
      next: () => this.loadProfile(),
      error: () => {
        alert('❌ Upload failed');
        this.loadingProfile = false;
        this.cdr.detectChanges();
      }
    });

    e.target.value = '';
  }

  // ================= PROFILE =================
  loadProfile() {
    this.ml.profile().subscribe({
      next: (res) => {
        this.profile = res;
        this.columns = res.columns;
        this.loadingProfile = false;
        this.cdr.detectChanges();
      },
      error: () => {
        alert('❌ Failed to analyze dataset');
        this.loadingProfile = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ================= CLEAN =================
  clean() {
    if (this.loadingClean || !this.profile?.issues.length) return;

    this.loadingClean = true;

    this.ml.clean().subscribe({
      next: (res: { report: string[] }) => {
        this.report = res.report;

        this.ml.profile().subscribe(p => {
          this.profile = p;
          this.columns = p.columns;
          this.loadingClean = false;
          this.cdr.detectChanges();
        });
      },
      error: () => {
        alert('❌ Cleaning failed');
        this.loadingClean = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ================= AUTOML =================
  

  // ================= DOWNLOAD =================
  download() {
    this.ml.download().subscribe(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'cleaned.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  // ================= RESET =================
  private reset(full: boolean) {
    this.profile = null;
    this.columns = [];
    this.report = [];
    if (full) this.automl = null;

    this.loadingProfile = false;
    this.loadingClean = false;
    this.loadingAutoML = false;
    this.loadingChat = false;

    this.cdr.detectChanges();
  }
}

