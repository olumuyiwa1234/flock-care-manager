# AI Knowledge Center

## What will be added
- An authenticated **AI Knowledge Center** with Church Profile, FAQs, Sermons, Documents, and AI Training Data tabs; searchable lists, entry counts, and create/edit/delete actions.
- Private document uploads for PDF, DOCX, and TXT up to 20 MB, with drag-and-drop, progress, viewing, and an Enabled/Disabled for AI setting.
- An Admin/Pastorate management view, a read-only department-leader view, and no member access. Unless you choose otherwise in the open question, leaders will see only information assigned to their own department.
- Ask Shepherd will use the saved church profile, FAQs, sermons, training answers, and document text only when enabled; its existing Bible, advice, and RCCG answers remain available.

## Technical approach
- Add the five requested church knowledge tables with church association, creator, and timestamps; enforce access in database policies as well as the screens. Use a private storage bucket and policies for uploaded documents.
- Extract searchable text from supported documents at upload, save it with document metadata, and include relevant enabled content in the authenticated `/api/chat` request. Do not send disabled documents to the AI.
- Add a home-screen tile and one authenticated route with the required page metadata. Keep existing chat history and model selection intact.
- Add small tests for role access, file type/size rules, and excluding disabled content; verify the upload and Ask Shepherd flow.
