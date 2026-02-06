// import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
// import { MlService, ProfileResponse } from '../../services/ml.service';

// @Component({
//   selector: 'app-auto-mlmodel',
//   standalone:false,
//   templateUrl: './auto-mlmodel.html',
//   styleUrls: ['./auto-mlmodel.css'],
// })
// export class AutoMLModel implements OnInit {

//   profile: ProfileResponse | null = null;
//   columns: string[] = [];
//   automl: any = null;

//   loadingProfile = false;
//   loadingAutoML = false;

//   showCodePopup = false;
//   generatedCode = '';
//   codeLoading = false;

//   constructor(
//     private ml: MlService,
//     private cdr: ChangeDetectorRef
//   ) {}

//   ngOnInit(): void {
//     // this.loadingProfile = true;
//     this.loadProfile();
//   }

//   loadProfile() {
//     this.ml.profile().subscribe({
//       next: (res) => {
//         this.profile = res;
//         this.columns = res.columns;
//         this.loadingProfile = false;
//         this.cdr.detectChanges();
//       },
//       error: () => {
//         this.profile = null;
//         this.loadingProfile = false;
//       }
//     });
//   }

//   run(target: string) {
//     if (this.loadingAutoML) return;

//     this.loadingAutoML = true;
//     this.ml.automl(target).subscribe({
//       next: (res) => {
//         this.automl = res;
//         this.loadingAutoML = false;
//         this.cdr.detectChanges();
//       },
//       error: () => {
//         alert('❌ AutoML failed');
//         this.loadingAutoML = false;
//       }
//     });
//   }
//   getCode() {
//   if (!this.automl?.best_model) return;

//   this.showCodePopup = true;
//   this.codeLoading = true;
//   this.generatedCode = '';

//   this.ml.getBestModelCode(this.automl.best_model).subscribe({
//     next: (res: any) => {
//       this.generatedCode = res.code;
//       this.codeLoading = false;
//       this.cdr.detectChanges();
//     },
//     error: () => {
//       alert('❌ Failed to get code');
//       this.codeLoading = false;
//     }
//   });
// }

// closeCodePopup() {
//   this.showCodePopup = false;
// }

// copyCode() {
//   navigator.clipboard.writeText(this.generatedCode).then(() => {
//     alert('Copied to clipboard ✅');
//   });
// }

// }

import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import {
  MlService,
  ProfileResponse,
  AutoMLResult,
  ModelCodeResponse
} from '../../services/ml.service';

@Component({
  selector: 'app-auto-mlmodel',
  standalone:false,
  templateUrl: './auto-mlmodel.html',
  styleUrls: ['./auto-mlmodel.css']
})
export class AutoMLModel implements OnInit {

  profile: ProfileResponse | null = null;
  automlResult: AutoMLResult | null = null;

  loadingAutoML = false;
  warningMessage = ''; 
  showCodePopup = false;
  codeLoading = false;
  generatedCode = '';

  constructor(
    private ml: MlService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadProfile();
    // this.runAutoML();
  }

  loadProfile() {
    this.ml.profile().subscribe({
      next: (res) => {
        this.profile = res;
        this.runAutoML();
        this.cdr.detectChanges();
      },
      error: () => {
        this.profile = null;
      }
    });
  }
  /** 🔥 Load profile first, then AutoML */
  initPage() {
    this.loadingAutoML = true;

    this.ml.profile().subscribe({
      next: (res) => {
        this.profile = res;

        // ✅ Dataset exists → run AutoML
        this.runAutoML();
      },
      error: () => {
        // ❌ No dataset
        this.profile = null;
        this.loadingAutoML = false;
        this.cdr.detectChanges();
      }
    });
  }
  /** 🚀 Run Gemini-powered AutoML */
  runAutoML() {
    if (this.loadingAutoML) return;

    this.loadingAutoML = true;
    this.automlResult = null;

    this.ml.automl().subscribe({
      next: (res: AutoMLResult) => {
        this.automlResult = res;
        // ✅ Handle Gemini messages
        if (res.ai_decision?.message) {
            this.warningMessage = res.ai_decision.message;
        }
        this.loadingAutoML = false;
        this.cdr.detectChanges();
      },
      error: () => {
        alert('❌ AutoML failed');
        this.loadingAutoML = false;
      }
    });
  }

  /** 💻 Fetch generated Python code */
  getCode() {
    if (!this.automlResult?.best_model) return;

    this.showCodePopup = true;
    this.codeLoading = true;
    this.generatedCode = '';

    this.ml.getBestModelCode(this.automlResult.best_model).subscribe({
      next: (res: ModelCodeResponse) => {
        this.generatedCode = res.code;
        this.codeLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        alert('❌ Failed to generate code');
        this.codeLoading = false;
      }
    });
  }

  closeCodePopup() {
    this.showCodePopup = false;
  }

  copyCode() {
    navigator.clipboard.writeText(this.generatedCode);
    alert('✅ Code copied to clipboard');
  }
}

