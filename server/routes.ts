import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertStudySessionSchema, updateStudySessionSchema, insertFriendshipSchema } from "@shared/schema";
// Object storage functionality can be added later if needed
// import { ObjectStorageService } from "./objectStorage";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Object storage routes for photo uploads
  app.post("/api/objects/upload", async (req, res) => {
    // Placeholder for object storage functionality
    res.json({ uploadURL: "placeholder-upload-url" });
  });

  // User routes
  app.get("/api/users/current", async (req, res) => {
    // For demo purposes, return the current_user
    const user = await storage.getUserByUsername("current_user");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Leaderboard routes
  app.get("/api/leaderboard/weekly", async (req, res) => {
    try {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      weekStart.setHours(0, 0, 0, 0);

      const leaderboard = await storage.getWeeklyLeaderboard(weekStart);
      res.json(leaderboard);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // Study session routes
  app.post("/api/sessions", async (req, res) => {
    try {
      const currentUser = await storage.getUserByUsername("current_user");
      if (!currentUser) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const sessionData = insertStudySessionSchema.parse(req.body);
      const session = await storage.createStudySession({
        ...sessionData,
        userId: currentUser.id
      });
      
      res.json(session);
    } catch (error) {
      res.status(400).json({ error: "Invalid session data" });
    }
  });

  app.get("/api/sessions/active", async (req, res) => {
    try {
      const currentUser = await storage.getUserByUsername("current_user");
      if (!currentUser) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const activeSession = await storage.getActiveSession(currentUser.id);
      res.json(activeSession);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active session" });
    }
  });

  app.patch("/api/sessions/:id", async (req, res) => {
    try {
      const sessionData = updateStudySessionSchema.parse(req.body);
      const session = await storage.updateStudySession(req.params.id, sessionData);
      res.json(session);
    } catch (error) {
      res.status(400).json({ error: "Invalid session data" });
    }
  });

  app.post("/api/sessions/:id/pause", async (req, res) => {
    try {
      const session = await storage.pauseSession(req.params.id);
      res.json(session);
    } catch (error) {
      res.status(404).json({ error: "Session not found" });
    }
  });

  app.post("/api/sessions/:id/resume", async (req, res) => {
    try {
      const session = await storage.resumeSession(req.params.id);
      res.json(session);
    } catch (error) {
      res.status(404).json({ error: "Session not found" });
    }
  });

  app.post("/api/sessions/:id/complete", async (req, res) => {
    try {
      const session = await storage.completeSession(req.params.id);
      res.json(session);
    } catch (error) {
      res.status(404).json({ error: "Session not found" });
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getStudySession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch session" });
    }
  });

  app.get("/api/sessions", async (req, res) => {
    try {
      const currentUser = await storage.getUserByUsername("current_user");
      if (!currentUser) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const sessions = await storage.getUserSessions(currentUser.id);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sessions" });
    }
  });

  // Friends routes
  app.get("/api/friends", async (req, res) => {
    try {
      const currentUser = await storage.getUserByUsername("current_user");
      if (!currentUser) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const friends = await storage.getUserFriends(currentUser.id);
      res.json(friends);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch friends" });
    }
  });

  app.get("/api/friends/requests", async (req, res) => {
    try {
      const currentUser = await storage.getUserByUsername("current_user");
      if (!currentUser) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const requests = await storage.getPendingFriendRequests(currentUser.id);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch friend requests" });
    }
  });

  app.post("/api/friends/request", async (req, res) => {
    try {
      const currentUser = await storage.getUserByUsername("current_user");
      if (!currentUser) {
        return res.status(401).json({ error: "User not authenticated" });
      }

      const { addresseeId } = insertFriendshipSchema.parse(req.body);
      
      // Check if friendship already exists
      const existing = await storage.getFriendship(currentUser.id, addresseeId);
      if (existing) {
        return res.status(400).json({ error: "Friendship already exists" });
      }

      const friendship = await storage.createFriendship({
        requesterId: currentUser.id,
        addresseeId
      });
      
      res.json(friendship);
    } catch (error) {
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  app.post("/api/friends/:id/accept", async (req, res) => {
    try {
      const friendship = await storage.updateFriendship(req.params.id, { status: "accepted" });
      res.json(friendship);
    } catch (error) {
      res.status(404).json({ error: "Friend request not found" });
    }
  });

  app.post("/api/friends/:id/decline", async (req, res) => {
    try {
      const friendship = await storage.updateFriendship(req.params.id, { status: "declined" });
      res.json(friendship);
    } catch (error) {
      res.status(404).json({ error: "Friend request not found" });
    }
  });

  // Photo proof upload completion
  app.put("/api/session-photos", async (req, res) => {
    try {
      if (!req.body.photoURL) {
        return res.status(400).json({ error: "photoURL is required" });
      }

      const objectStorageService = new ObjectStorageService();
      const objectPath = objectStorageService.normalizeObjectEntityPath(req.body.photoURL);

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error processing photo upload:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
