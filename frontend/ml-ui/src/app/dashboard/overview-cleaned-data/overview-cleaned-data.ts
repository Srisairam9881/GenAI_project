import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MlService, ProfileResponse } from '../../services/ml.service';

@Component({
  selector: 'app-overview-cleaned-data',
  standalone: false,
  templateUrl: './overview-cleaned-data.html',
  styleUrls: ['./overview-cleaned-data.css'],
})
export class OverviewCleanedData implements OnInit {

  profile: ProfileResponse | null = null;
  columns: string[] = [];
  report: string[] = [];

  loadingProfile = false;
  loadingClean = false;
  downloading = false;

  constructor(
    private ml: MlService,
    private cdr: ChangeDetectorRef
  ) {}

  // ================= INIT =================
  ngOnInit(): void {
    // this.loadingProfile = true;
    this.loadProfile();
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
        this.profile = null;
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

        // reload updated profile
        this.loadProfile();
        this.loadingClean = false;
      },
      error: () => {
        alert('❌ Cleaning failed');
        this.loadingClean = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ================= DOWNLOAD =================
  download() {
    if (this.downloading) return;
    this.downloading = true;

    this.ml.download().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'cleaned.csv';
        a.click();
        window.URL.revokeObjectURL(url);
        this.downloading = false;
      },
      error: () => {
        alert('❌ Download failed');
        this.downloading = false;
      }
    });
  }

  // ================= STATE =================
  get isCleaned(): boolean {
    return !!this.report.length || !this.profile?.issues.length;
  }
}
