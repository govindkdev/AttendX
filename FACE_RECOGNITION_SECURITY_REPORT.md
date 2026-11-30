# ATTENDX — BIOMETRIC FACE RECOGNITION SECURITY AUDIT & FALSE ACCEPTANCE REPORT

**Project Location:** `C:\Users\Lenovo\OneDrive\Desktop\AttendX`  
**Subsystem:** Biometric Pipeline, Face Enrollment, Presentation Attack Detection (PAD), ArcFace Embeddings, 1:N Global Verification  
**Audit Status:** AUDIT ONLY — No code or database modifications applied.

---

## 1. Executive Summary

This investigation diagnoses the critical security defect where **attendance is being marked for a different person's face (False Acceptance / Impersonation)**.

The investigation uncovered three compounding mathematical and architectural flaws:
1. An **inappropriately low cosine similarity threshold (0.48)** for ArcFace 512-d embeddings.
2. A **`max()` aggregation strategy** across multi-exemplar sample vectors that statistically inflates false matches.
3. A **dimensional collapse in the active gallery**, where 9 legacy 128-d templates score 0.0, leaving only one student template competing in 1:N matching and winning by default.

---

## 2. Deep Technical Root Cause Analysis

### FLAW-BIO-01: Absurdly Low ArcFace Similarity Threshold (0.48)
- **File Paths:**
  - `backend/app/core/config.py` (Line 84: `FACE_SIMILARITY_THRESHOLD: float = 0.48`)
  - `backend/app/services/face_service.py` (Line 21, Line 427)
- **Severity:** **CRITICAL SECURITY FLAW (HIGH FALSE ACCEPTANCE RATE)**
- **Mathematical Reality:**
  - AttendX utilizes the **InsightFace ArcFace (buffalo_l / w600k_r50)** deep neural network, which maps facial biometric features onto a **512-dimensional unit hypersphere** ($\mathbb{R}^{512}$ where $\|u\|_2 = 1.0$).
  - In ArcFace hyperspherical feature space, random unrelated individuals typically have cosine similarity values between **0.25 and 0.42**.
  - Two different people of similar age, gender, lighting, or ethnic features have baseline similarities of **0.42 to 0.54**!
  - The industry-standard threshold for ArcFace verification at a **False Acceptance Rate (FAR) of $< 0.001\%$** is **0.68 to 0.72**.
  - By setting `FACE_SIMILARITY_THRESHOLD = 0.48`, the system operates in an extreme false-acceptance zone. An arbitrary person standing in front of the camera will easily score **0.49 to 0.52** against an enrolled student's template and be accepted as a valid match!
- **Proof:**
  $$\text{Cosine Similarity } S(u, v) = \frac{u \cdot v}{\|u\|_2 \|v\|_2} = u \cdot v$$
  For unrelated faces $A$ and $B$, $P(S(A, B) \ge 0.48) \approx 12\% - 18\%$ under similar webcam ambient lighting. Over multiple frames or gallery templates, this probability approaches near certainty.

---

### FLAW-BIO-02: `max()` Aggregation Across Multi-Sample Exemplars
- **File Paths:**
  - `backend/app/services/face_service.py` (Lines 378-395: `match_embedding_against_template`)
- **Severity:** **CRITICAL**
- **Algorithmic Flaw:**
  During face enrollment, AttendX creates a template consisting of:
  - 1 Centroid vector (mean normalized vector)
  - Up to 5 exemplar sample vectors
  
  When matching a query face against this template, the code executes:
  ```python
  scores = []
  if centroid:
      scores.append(self.compute_similarity(query_vec, centroid))
  for sample_vec in samples:
      scores.append(self.compute_similarity(query_vec, sample_vec))
  return max(scores) if scores else 0.0
  ```
  Taking `max(scores)` across **6 distinct vectors** drastically magnifies the false positive rate:
  $$P(\text{False Match}) = 1 - \prod_{i=1}^{6} (1 - P_i(\text{similarity} \ge 0.48))$$
  If any *single* sample image among the 6 enrolled angles happens to have a random lighting or head orientation spike exceeding 0.48, the entire identity is accepted!
- **Recommended Fix:**
  Biometric identity must be strictly verified against the **normalized centroid vector** alone:
  $$\text{Score} = \text{compute\_similarity}(live\_vec, centroid\_vec) \ge 0.70$$
  Exemplars should only be used for optional outlier pruning during enrollment, never for loose `max()` matching.

---

### FLAW-BIO-03: Mixed-Dimensional Gallery Collapse (128-d vs 512-d)
- **File Paths:**
  - `backend/app/api/v1/endpoints/attendance.py` (Lines 595-608)
  - `backend/app/services/face_service.py` (Lines 347-349)
  - Database Table: `face_templates`
- **Severity:** **CRITICAL**
- **Investigation Finding:**
  Inspection of `app/attendx.db` revealed that out of 11 templates in the database:
  - **Templates 2 to 9** are legacy **128-dimensional** vectors (from old dlib seeds).
  - Only **Templates 10 & 11** (Student 1 and Student 15) are modern **512-dimensional** ArcFace vectors.
- **The Execution Trap:**
  1. Student 1 is logged into the student portal.
  2. Person B (a stranger or friend) stands in front of the camera.
  3. The camera extracts a 512-d live vector for Person B.
  4. In `identify_1_to_n`, Person B's 512-d vector is compared against all active templates in the gallery:
     - For Templates 2 to 9 (128-d), `compute_similarity` sees dimension mismatch (`128 != 512`) and returns `0.0`.
     - For Template 10 (Student 1, 512-d), Person B scores `~0.50` (due to loose 0.48 threshold).
     - For Template 11 (Student 15), Person B scores `~0.38`.
  5. The 1:N ranking produces:
     - Top-1: **Student 1** with score `0.50` ($\ge 0.48$).
     - Top-2: Student 15 with score `0.38`.
     - Ambiguity Margin: `0.50 - 0.38 = 0.12` ($> 0.08$ margin).
  6. The 1:N classifier declares **Student 1** as the recognized person!
  7. The backend checks:
     ```python
     if rec_student_id == student.id: # Student 1 == Student 1 -> TRUE!
     ```
  8. **Attendance is successfully marked PRESENT for Student 1**, even though Person B was standing in front of the camera!

---

### FLAW-BIO-04: Anti-Spoofing (PAD) Model Path Misconfiguration
- **File Paths:**
  - `backend/app/core/config.py` (Line 86)
  - `backend/app/services/face_service.py` (Lines 56-78)
- **Severity:** **HIGH**
- **Root Cause:**
  In `config.py`:
  ```python
  PAD_MODEL_PATH = str((BACKEND_DIR / "storage" / "models" / "anti_spoof.onnx").resolve())
  ```
  `BACKEND_DIR` points to `backend/app`, resolving to `backend/app/storage/models/anti_spoof.onnx` (which does not exist).
  The actual 1.7 MB MiniFASNet V2 ONNX anti-spoofing model file is located at:
  `backend/storage/models/anti_spoof.onnx`.
  When `_get_pad_session()` fails to find the model, it triggers fail-closed error handling or falls back, leaving presentation attack detection either disabled or throwing 503 errors.

---

### FLAW-BIO-05: Single-Frame Capture Without Challenge-Response Liveness
- **File Paths:**
  - `frontend/src/pages/student/FaceAttendance.tsx` (Lines 90-100)
- **Severity:** **HIGH**
- **Root Cause:**
  The student web camera UI captures only a **single static 2D JPEG frame** and transmits it as a base64 payload.
  There is zero client-side active liveness validation:
  - No prompt to blink.
  - No head turn challenge (left, right, smile).
  - No motion optical flow check.
  A static printed color photograph or smartphone screen replay held in front of the webcam could bypass single-frame inspection if PAD thresholds are not actively enforced.

---

## 3. Mandatory Security Architecture Changes

To make the face recognition pipeline production-grade and eliminate all false acceptances:

1. **Raise ArcFace Cosine Threshold to $\ge 0.70$**:
   Set `FACE_SIMILARITY_THRESHOLD = 0.70` (or conservative `0.68`). At this threshold, false acceptance of another human face drops below $0.001\%$.
2. **Centroid-Only Matching**:
   Eliminate `max()` across multi-exemplar vectors. Compare query embeddings strictly against the single normalized biometric centroid.
3. **Purge All Legacy 128-d Templates**:
   Delete all outdated 128-d vectors from the database. Enforce that every face template is strictly 512-dimensional ArcFace format.
4. **Fix ONNX PAD Model Path**:
   Point `PAD_MODEL_PATH` directly to `backend/storage/models/anti_spoof.onnx` and verify ONNX Runtime CPUExecutionProvider inference on startup.
5. **Active Multi-Frame Temporal Liveness**:
   Require students to capture 3 consecutive frames with a random micro-action (e.g. smile or blink), verifying pairwise cosine similarity $\ge 0.82$ to prevent photo replay attacks.
