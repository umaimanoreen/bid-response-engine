'use client';

import React, { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Settings,
  Database,
  TrendingUp,
  PenTool,
  CheckCircle,
  Zap,
  Sparkles,
  UploadCloud,
  X,
  AlertCircle,
  FileBadge,
} from 'lucide-react';
import { SAMPLE_RFPS } from '../../../../lib/sample-rfp';
import styles from './NewBid.module.css';

interface StepperStage {
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  status: 'idle' | 'running' | 'done';
}

type InputMode = 'upload' | 'text';

export default function NewBid() {
  const router = useRouter();

  // Mode toggle
  const [inputMode, setInputMode] = useState<InputMode>('upload');

  // File Upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manual Form State
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [sector, setSector] = useState('IT Services');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');
  const [rfpText, setRfpText] = useState('');

  // App UI States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisBidId, setAnalysisBidId] = useState<number | null>(null);
  const [processingTitle, setProcessingTitle] = useState('');

  const [stages, setStages] = useState<StepperStage[]>([
    { label: 'Document Parsing', desc: 'Analyzing RFP layout and extracting document metadata...', icon: FileText, status: 'idle' },
    { label: 'Requirement Extraction', desc: 'Identifying mandatory, optional, and commercial clauses...', icon: Settings, status: 'idle' },
    { label: 'Capability Retrieval', desc: 'Cross-referencing requirements with corporate project database...', icon: Database, status: 'idle' },
    { label: 'Win Prob Scoring', desc: 'Running pricing, sector history, and compliance algorithms...', icon: TrendingUp, status: 'idle' },
    { label: 'Proposal Engineering', desc: 'Drafting executive summaries, compliance matrices, and commercial sections...', icon: PenTool, status: 'idle' },
  ]);

  // ─── Drag & Drop Handlers ────────────────────────────────────────────────────
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) validateAndSetFile(file);
  }, []);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSetFile(file);
  };

  const validateAndSetFile = (file: File) => {
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword', 'text/plain', 'text/markdown'];
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!allowed.includes(file.type) && !['pdf', 'docx', 'doc', 'txt', 'md'].includes(ext || '')) {
      alert('Unsupported file type. Please upload a PDF, DOCX, DOC, or TXT file.');
      return;
    }
    setUploadedFile(file);
  };

  const removeFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ─── Load Sample RFP ─────────────────────────────────────────────────────────
  const loadSample = (sampleId: string) => {
    const sample = SAMPLE_RFPS.find(s => s.id === sampleId);
    if (sample) {
      setInputMode('text');
      setTitle(sample.title);
      setClient(sample.issuer);
      setSector(sample.sector);
      setBudget(sample.budget);
      setDeadline(sample.deadline);
      setRfpText(sample.text);
    }
  };

  // ─── Start Analysis ───────────────────────────────────────────────────────────
  const handleStartAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();

    if (inputMode === 'upload' && !uploadedFile) {
      alert('Please upload an RFP file first.');
      return;
    }
    if (inputMode === 'text' && (!title || !client || !rfpText || !deadline || !budget)) {
      alert('Please fill out all fields.');
      return;
    }

    const displayTitle = inputMode === 'upload' ? (uploadedFile?.name ?? 'Uploaded RFP') : title;
    setProcessingTitle(displayTitle);
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setCurrentStageIndex(0);
    setStages(prev => prev.map((s, idx) => idx === 0 ? { ...s, status: 'running' } : s));

    // Simulate visual progress while API call happens
    let stageIdx = 0;
    let progress = 0;
    const interval = setInterval(() => {
      progress += 1.5;
      setAnalysisProgress(Math.min(Math.round(progress), 95)); // stop at 95 until done

      if (progress % 19 < 1.5 && progress < 95) {
        setStages(prev => prev.map((s, idx) => {
          if (idx === stageIdx) return { ...s, status: 'done' };
          if (idx === stageIdx + 1) return { ...s, status: 'running' };
          return s;
        }));
        stageIdx = Math.min(stageIdx + 1, 4);
        setCurrentStageIndex(stageIdx);
      }
    }, 100);

    try {
      let bidId: number;

      if (inputMode === 'upload' && uploadedFile) {
        // ── FILE UPLOAD PATH ──
        const fd = new FormData();
        fd.append('rfp_file', uploadedFile);

        const res = await fetch('/api/bids/upload', { method: 'POST', body: fd });

        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Upload and analysis failed.');
        }
        const data = await res.json();
        bidId = data.id;
      } else {
        // ── TEXT ENTRY PATH ──
        const createRes = await fetch('/api/bids', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bid_name: title, client, sector, budget, deadline,
            rfp_text: rfpText, status: 'analyzing'
          })
        });
        if (!createRes.ok) {
          const errData = await createRes.json();
          throw new Error(errData.error || 'Failed to create bid.');
        }
        const { id } = await createRes.json();
        bidId = id;

        // Run analysis
        const analyzeRes = await fetch(`/api/bids/${id}/analyze`, { method: 'POST' });
        if (!analyzeRes.ok) {
          const errData = await analyzeRes.json();
          throw new Error(errData.error || 'AI analysis failed.');
        }
      }

      // Complete progress bar
      clearInterval(interval);
      setAnalysisProgress(100);
      setStages(prev => prev.map(s => ({ ...s, status: 'done' })));
      setAnalysisBidId(bidId);

      // Small delay before redirect for the wow-effect
      setTimeout(() => router.push(`/bids/${bidId}`), 1200);
    } catch (err: any) {
      clearInterval(interval);
      console.error(err);
      alert(err.message || 'Error running analysis.');
      setIsAnalyzing(false);
      setAnalysisProgress(0);
      setStages(prev => prev.map(s => ({ ...s, status: 'idle' })));
    }
  };

  // ─── Analysis Running Overlay ─────────────────────────────────────────────────
  if (isAnalyzing) {
    return (
      <div className={styles.stepperOverlay}>
        <div className={styles.stepperContainer}>
          <div className={styles.stepperHeader}>
            <div className={styles.stepperTitleRow}>
              <Sparkles className={styles.sparkleIcon} />
              <h2>AI Engine Analysis in Progress</h2>
            </div>
            <p>Processing: <span className={styles.activeProposalTitle}>{processingTitle}</span></p>
          </div>

          <div className={styles.progressBarWrapper}>
            <div className={styles.progressBar}>
              <div className={styles.progressFill} style={{ width: `${analysisProgress}%` }}></div>
            </div>
            <div className={styles.progressPercent}>{analysisProgress}%</div>
          </div>

          <div className={styles.stageList}>
            {stages.map((stage, idx) => {
              const StageIcon = stage.icon;
              const isRunning = stage.status === 'running';
              const isDone = stage.status === 'done';
              let cardClass = styles.stageCard;
              if (isRunning) cardClass += ` ${styles.stageRunning}`;
              if (isDone) cardClass += ` ${styles.stageDone}`;

              return (
                <div key={idx} className={cardClass}>
                  <div className={styles.stageIconWrapper}>
                    {isDone ? <CheckCircle className={styles.checkIcon} /> : <StageIcon className={styles.stageIcon} />}
                  </div>
                  <div className={styles.stageDetails}>
                    <h4>{stage.label}</h4>
                    <p>{stage.desc}</p>
                  </div>
                  {isRunning && <div className={styles.pulseIndicator}></div>}
                </div>
              );
            })}
          </div>

          {analysisProgress === 100 && (
            <div className={styles.completeBanner}>
              <CheckCircle className={styles.completeIcon} />
              <span>Analysis Complete! Redirecting to report...</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── Main Form ────────────────────────────────────────────────────────────────
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerTitle}>
          <h1>RFP Proposal Ingestion</h1>
          <p>Upload an RFP document or paste text to launch AI compliance analysis and proposal synthesis.</p>
        </div>
      </header>

      {/* Quick-Start Presets */}
      <section className={`${styles.samplesSection} glass-panel`}>
        <h3>Quick-Start Sandbox Presets</h3>
        <p>Load a built-in sample RFP to demo the AI engine instantly.</p>
        <div className={styles.presetButtons}>
          <button type="button" onClick={() => loadSample('sample-cybersecurity')} className="btn btn-secondary">
            <Zap className={styles.presetIcon} /> Cybersecurity Monitoring (SBP)
          </button>
          <button type="button" onClick={() => loadSample('sample-erp')} className="btn btn-secondary">
            <Zap className={styles.presetIcon} /> ERP &amp; Cloud Migration (PIA)
          </button>
        </div>
      </section>

      {/* Mode Toggle */}
      <div className={styles.modeToggle}>
        <button
          type="button"
          className={`${styles.modeBtn} ${inputMode === 'upload' ? styles.modeBtnActive : ''}`}
          onClick={() => setInputMode('upload')}
        >
          <UploadCloud className={styles.modeIcon} /> Upload File
        </button>
        <button
          type="button"
          className={`${styles.modeBtn} ${inputMode === 'text' ? styles.modeBtnActive : ''}`}
          onClick={() => setInputMode('text')}
        >
          <FileText className={styles.modeIcon} /> Paste / Type Text
        </button>
      </div>

      <form onSubmit={handleStartAnalysis} className={`${styles.ingestionForm} glass-panel`}>

        {/* ── FILE UPLOAD MODE ── */}
        {inputMode === 'upload' && (
          <div className={styles.uploadSection}>
            <div
              className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ''} ${uploadedFile ? styles.dropzoneHasFile : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => !uploadedFile && fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt,.md"
                className={styles.hiddenInput}
                onChange={handleFileInputChange}
              />

              {!uploadedFile ? (
                <div className={styles.dropzonePrompt}>
                  <UploadCloud className={styles.uploadCloudIcon} />
                  <h3>Drag &amp; Drop your RFP file here</h3>
                  <p>Supports <strong>PDF</strong>, <strong>DOCX</strong>, <strong>DOC</strong>, <strong>TXT</strong></p>
                  <button type="button" className="btn btn-secondary" onClick={() => fileInputRef.current?.click()}>
                    Browse Files
                  </button>
                </div>
              ) : (
                <div className={styles.filePreview}>
                  <FileBadge className={styles.fileBadgeIcon} />
                  <div className={styles.fileInfo}>
                    <span className={styles.fileName}>{uploadedFile.name}</span>
                    <span className={styles.fileSize}>{(uploadedFile.size / 1024).toFixed(1)} KB</span>
                  </div>
                  <button type="button" className={styles.removeFileBtn} onClick={(e) => { e.stopPropagation(); removeFile(); }}>
                    <X className={styles.removeIcon} />
                  </button>
                </div>
              )}
            </div>

            <div className={styles.uploadInfo}>
              <AlertCircle className={styles.infoIcon} />
              <span>
                The AI engine will automatically extract the project title, client, budget, deadline, sector, and all requirements from your uploaded document. 
                You can download a <a href="/sample-rfp.pdf" download className={styles.downloadLink} onClick={(e) => e.stopPropagation()}><strong>Dummy Sample PDF RFP</strong></a> here to test the upload feature.
              </span>
            </div>
          </div>
        )}

        {/* ── TEXT / MANUAL MODE ── */}
        {inputMode === 'text' && (
          <div className={styles.textSection}>
            <div className={styles.formGrid}>
              <div className="form-group">
                <label className="form-label">RFP Project Title</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Enterprise Security Audit &amp; Operations Strengthening"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required={inputMode === 'text'}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Client Organization</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. National Transmission &amp; Despatch Company (NTDC)"
                  value={client}
                  onChange={e => setClient(e.target.value)}
                  required={inputMode === 'text'}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Sector Category</label>
                <select className="form-control" value={sector} onChange={e => setSector(e.target.value)}>
                  <option value="IT Services">IT Services</option>
                  <option value="Construction">Construction</option>
                  <option value="Energy">Energy</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Education">Education</option>
                  <option value="Telecom">Telecom</option>
                  <option value="Finance">Finance</option>
                  <option value="Logistics">Logistics</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Estimated Contract Budget</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. PKR 35M"
                  value={budget}
                  onChange={e => setBudget(e.target.value)}
                  required={inputMode === 'text'}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Submission Deadline</label>
                <input
                  type="date"
                  className="form-control"
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                  required={inputMode === 'text'}
                />
              </div>
            </div>
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label">RFP Document Text</label>
              <textarea
                className="form-control"
                rows={12}
                placeholder="Paste raw RFP text contents, section briefs, or requirements list here..."
                value={rfpText}
                onChange={e => setRfpText(e.target.value)}
                required={inputMode === 'text'}
              ></textarea>
            </div>
          </div>
        )}

        <div className={styles.submitRow}>
          <button type="submit" className="btn btn-primary">
            <Sparkles className={styles.presetIcon} />
            {inputMode === 'upload' ? 'Upload & Analyse RFP' : 'Start AI Proposal Synthesis'}
          </button>
        </div>
      </form>
    </div>
  );
}
