import express from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  createnotes,
  deletnotes,
  getallnote,
  updatenotes,
  getnotebyid,
} from "../controllers/notecontrollers.js";

const route = express.Router();

route.use(requireAuth);

route.get("/", getallnote);
route.get("/:id", getnotebyid);
route.post("/", createnotes);
route.put("/:id", updatenotes);
route.delete("/:id", deletnotes);

export default route;