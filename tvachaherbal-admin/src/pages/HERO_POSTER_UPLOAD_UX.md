# Hero poster upload — UX flow

## 1. UX flow for the updated form

### Add new poster
1. Admin goes to **Hero Posters → Add Poster**.
2. **Image**: Sees a drop zone: “Drop image here or click to browse.” No URL field.
3. User **drops a file** or **clicks** to open file picker. Allowed: JPG, PNG, WebP; max 8MB; 1920×1080 recommended.
4. **Validation**: If type/size invalid, an error message and toast appear; no preview.
5. **Preview**: On valid file, a 16:9 preview appears with a remove (×) button. User can clear and choose another.
6. **Other fields**: Linked product (optional dropdown), Title, CTA, Active toggle — unchanged.
7. **Submit**: User clicks “Add Poster”. Frontend first uploads the image via `POST /api/upload/image` (multipart), then creates the poster with the returned URL. Success toast and redirect to list.

### Edit existing poster
1. Admin opens a poster from the list.
2. **Image**: Shows current poster image as preview (from existing URL). User can drop/select a new file to replace it, or click × to clear (on edit, “clear” reverts to showing the existing image until a new file is chosen).
3. If user **does not** change the image, submit uses the existing `poster.image` URL (no upload).
4. If user **selects a new file**, preview updates; on submit, frontend uploads the new image then updates the poster with the new URL.
5. Other fields and submit behaviour same as add (with “Update Poster” and update API).

### Validation and feedback
- **File type**: Only JPG, PNG, WebP. Else: inline error + toast.
- **File size**: Max 8MB. Else: inline error + toast.
- **Required**: New poster must have an image (preview or existing). Else: toast on submit.
- **Upload failure**: Toast with server message; form is not submitted.
- **Success**: Toast “Poster added” / “Poster updated” and redirect to Hero Posters list.

---

## 2. Frontend upload handler (React + FormData)

- **Upload helper** (`src/lib/api.js`): `uploadImage(formData)` sends `POST /api/upload/image` with `FormData` (no `Content-Type` header so the browser sets the multipart boundary). Returns `{ url }`. On 401, clears token and redirects to login.
- **Validation** (`src/lib/heroPosterUpload.js`): `validateHeroPosterFile(file)` checks type (jpeg, png, webp) and size (≤ 8MB). Returns `{ valid, error }`.
- **Form flow** (`src/pages/HeroPosterEdit.jsx`):
  - State: `selectedFile`, `previewUrl`, `dragOver`, `uploadError`.
  - File input is hidden; a drop zone div triggers it on click and handles drag/drop.
  - On valid file: set `selectedFile`, create object URL for `previewUrl`.
  - On submit: if `selectedFile`, build `FormData`, append `image`, call `uploadImage(formData)`, then use returned `url` as `image` in the create/update JSON body. If no new file (edit), use existing `poster.image`.

---

## 3. Backend endpoint example (Express + Multer)

See **`backend-examples/upload-hero-posters.js`** in the repo.

- **Route**: `POST /api/upload/image`.
- **Auth**: Protect with admin auth middleware; frontend sends `Authorization: Bearer <token>`.
- **Body**: `multipart/form-data`, field name **`image`**.
- **Multer**: `diskStorage` to `uploads/hero-posters/`, filename like `hero-<timestamp>-<random>.<ext>`. `fileFilter` allows only JPG/PNG/WebP. `limits.fileSize`: 8MB.
- **Response**: `{ success: true, url: '<baseUrl>/uploads/hero-posters/<filename>' }`.
- **Static files**: Serve `uploads` so the returned URL is reachable, e.g. `app.use('/uploads', express.static('uploads'))`.

This fits Tvacha Herbal’s hero posters and keeps the form minimal while supporting drag-and-drop, preview, and clear errors.
