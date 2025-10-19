const User = {
  id: "",
  name: "",
  email: "",
  avatar: undefined,
  token: undefined,
  role: undefined,
};

const Message = {
  id: "",
  content: "",
  sender: User,
  chat: null,
  createdAt: "",
  fileUrl: undefined,
  fileType: undefined,
  fileName: undefined,
  fileSize: undefined,
};

const Chat = {
  id: "",
  name: "",
  isGroupChat: false,
  users: [],
  avatar: undefined,
  latestMessage: undefined,
};

const AppState = {
  user: null,
  chats: [],
  selectedChat: null,
};

const AppAction = {
  SET_USER: "SET_USER",
  SET_CHATS: "SET_CHATS",
  SELECT_CHAT: "SELECT_CHAT",
  UPDATE_CHAT: "UPDATE_CHAT",
};
const Assignment = {
  id: 0,
  title: "",
  description: "",
  deadline: "",
  type: "",
  attachment: undefined,
  resourceLinks: [],
  allowResubmit: false,
  submissions: [],
};

const Submission = {
  id: 0,
  user: User,
  status: "Pending",
  marks: null,
  submittedAt: "",
  fileUrl: undefined,
  text: undefined,
  feedback: undefined,
};

const AppContextType = {
  state: AppState,
  dispatch: function () {},
};

export {
  User,
  Message,
  Chat,
  AppState,
  AppAction,
  AppContextType,
  Assignment,
  Submission,
};
