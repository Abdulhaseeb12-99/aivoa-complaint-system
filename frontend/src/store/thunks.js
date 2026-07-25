import { api } from "../api/client";
import { setComplaint, setLoading, setError, setLastUpdatedFields, resetToEmpty } from "./complaintSlice";
import { setMessages, addMessage, setSending } from "./chatSlice";
import {
  startExtraction,
  setExtractionProgress,
  finishExtraction,
  setCompleteness,
  setDuplicates,
} from "./uiSlice";

/** Creates a brand-new complaint session and loads (empty) chat history. */
export const initComplaint = () => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const { data } = await api.createComplaint();
    dispatch(setComplaint(data));
  } catch (err) {
    dispatch(setError(err.message || "Failed to initialize complaint session"));
  }
};

/** Sends a chat message (covers both the "log complaint" and "edit complaint" tools). */
export const sendChatMessage = (complaintId, message) => async (dispatch) => {
  dispatch(
    addMessage({
      id: `local-${Date.now()}`,
      role: "user",
      content: message,
      created_at: new Date().toISOString(),
    })
  );

  dispatch(setSending(true));

  try {
    // Create complaint only if it doesn't exist yet
    let currentComplaintId = complaintId;

    if (!currentComplaintId) {
      const { data } = await api.createComplaint();
      dispatch(setComplaint(data));
      currentComplaintId = data.id;
    }

    const { data } = await api.sendChat(currentComplaintId, message);

    dispatch(setComplaint(data.complaint));
    dispatch(setLastUpdatedFields(data.updated_fields));

    dispatch(
      addMessage({
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        created_at: new Date().toISOString(),
      })
    );
  } catch (err) {
    dispatch(
      addMessage({
        id: `error-${Date.now()}`,
        role: "assistant",
        content:
          "Sorry, something went wrong processing that message. Please try again.",
        created_at: new Date().toISOString(),
      })
    );
  } finally {
    dispatch(setSending(false));
  }
};

/** Uploads a document (Document Extraction Tool) with a simulated progress bar. */
export const uploadDocument = (complaintId, file) => async (dispatch) => {
  dispatch(startExtraction());

  const stages = [
    { progress: 25, stage: "Reading document content..." },
    { progress: 55, stage: "Extracting complaint fields..." },
    { progress: 80, stage: "Running AI risk assessment..." },
  ];

  let stageIndex = 0;

  const interval = setInterval(() => {
    if (stageIndex < stages.length) {
      dispatch(setExtractionProgress(stages[stageIndex]));
      stageIndex++;
    }
  }, 500);

  try {
    let currentComplaintId = complaintId;

    // Create complaint only on first upload
    if (!currentComplaintId) {
      const { data } = await api.createComplaint();
      dispatch(setComplaint(data));
      currentComplaintId = data.id;
    }

    const { data } = await api.uploadDocument(currentComplaintId, file);

    dispatch(setComplaint(data.complaint));
    dispatch(setLastUpdatedFields(data.updated_fields));

    dispatch(
      addMessage({
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: data.reply,
        created_at: new Date().toISOString(),
      })
    );
  } catch (err) {
    dispatch(
      addMessage({
        id: `error-${Date.now()}`,
        role: "assistant",
        content:
          "I couldn't process that document. Please check the file and try again.",
        created_at: new Date().toISOString(),
      })
    );
  } finally {
    clearInterval(interval);
    dispatch(finishExtraction());
  }
};
export const fetchCompleteness = (complaintId) => async (dispatch) => {
  try {
    const { data } = await api.getCompleteness(complaintId);
    dispatch(setCompleteness(data));
  } catch (err) {
    console.error(err);
  }
};

export const saveComplaint = (complaintId) => async (dispatch) => {
  try {
    const { data } = await api.saveComplaint(complaintId);
    dispatch(setComplaint(data));
  } catch (err) {
    console.error(err);
  }
};

export const resetComplaint = (complaintId) => async (dispatch) => {
  try {
    const { data } = await api.resetComplaint(complaintId);
    dispatch(setComplaint(data));
    dispatch(resetToEmpty());
    dispatch(setMessages([]));
  } catch (err) {
    console.error(err);
  }
};