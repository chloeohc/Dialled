import { 
  type User, 
  type InsertUser, 
  type Friendship, 
  type InsertFriendship,
  type StudySession,
  type InsertStudySession,
  type UpdateStudySession,
  type WeeklyLeaderboard
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // Friendships
  getFriendship(requesterId: string, addresseeId: string): Promise<Friendship | undefined>;
  createFriendship(friendship: InsertFriendship & { requesterId: string }): Promise<Friendship>;
  updateFriendship(id: string, updates: Partial<Friendship>): Promise<Friendship>;
  getUserFriends(userId: string): Promise<User[]>;
  getPendingFriendRequests(userId: string): Promise<(Friendship & { requester: User })[]>;

  // Study Sessions
  getStudySession(id: string): Promise<StudySession | undefined>;
  createStudySession(session: InsertStudySession & { userId: string }): Promise<StudySession>;
  updateStudySession(id: string, updates: UpdateStudySession): Promise<StudySession>;
  getUserSessions(userId: string): Promise<StudySession[]>;
  getActiveSession(userId: string): Promise<StudySession | undefined>;
  pauseSession(id: string): Promise<StudySession>;
  resumeSession(id: string): Promise<StudySession>;
  completeSession(id: string): Promise<StudySession>;

  // Leaderboard
  getWeeklyLeaderboard(weekStart: Date): Promise<(WeeklyLeaderboard & { user: User })[]>;
  updateWeeklyStats(userId: string, minutes: number): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private friendships: Map<string, Friendship> = new Map();
  private studySessions: Map<string, StudySession> = new Map();
  private weeklyLeaderboards: Map<string, WeeklyLeaderboard> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create some initial users
    const users = [
      { username: "sarah_m", email: "sarah@example.com", totalMinutes: 1247, currentStreak: 7, maxStreak: 12, level: 8 },
      { username: "alex_k", email: "alex@example.com", totalMinutes: 1092, currentStreak: 4, maxStreak: 8, level: 6 },
      { username: "emma_r", email: "emma@example.com", totalMinutes: 623, currentStreak: 2, maxStreak: 5, level: 4 },
      { username: "current_user", email: "you@example.com", totalMinutes: 847, currentStreak: 12, maxStreak: 15, level: 7 },
    ];

    users.forEach(userData => {
      const user: User = {
        id: randomUUID(),
        profileImageUrl: null,
        ...userData
      };
      this.users.set(user.id, user);
    });

    // Create friendships
    const userList = Array.from(this.users.values());
    const currentUser = userList.find(u => u.username === "current_user")!;
    const sarah = userList.find(u => u.username === "sarah_m")!;
    const alex = userList.find(u => u.username === "alex_k")!;

    const friendships = [
      { requesterId: currentUser.id, addresseeId: sarah.id, status: "accepted" },
      { requesterId: currentUser.id, addresseeId: alex.id, status: "accepted" },
    ];

    friendships.forEach(friendshipData => {
      const friendship: Friendship = {
        id: randomUUID(),
        createdAt: new Date(),
        ...friendshipData
      };
      this.friendships.set(friendship.id, friendship);
    });

    // Create weekly leaderboard
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay()); // Start of week
    weekStart.setHours(0, 0, 0, 0);

    userList.forEach((user, index) => {
      const leaderboard: WeeklyLeaderboard = {
        id: randomUUID(),
        userId: user.id,
        weekStart,
        weeklyMinutes: user.totalMinutes,
        rank: index + 1
      };
      this.weeklyLeaderboards.set(leaderboard.id, leaderboard);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      id: randomUUID(),
      totalMinutes: 0,
      currentStreak: 0,
      maxStreak: 0,
      level: 1,
      profileImageUrl: null,
      ...insertUser
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error("User not found");
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getFriendship(requesterId: string, addresseeId: string): Promise<Friendship | undefined> {
    return Array.from(this.friendships.values()).find(
      f => (f.requesterId === requesterId && f.addresseeId === addresseeId) ||
           (f.requesterId === addresseeId && f.addresseeId === requesterId)
    );
  }

  async createFriendship(friendship: InsertFriendship & { requesterId: string }): Promise<Friendship> {
    const newFriendship: Friendship = {
      id: randomUUID(),
      status: "pending",
      createdAt: new Date(),
      ...friendship
    };
    this.friendships.set(newFriendship.id, newFriendship);
    return newFriendship;
  }

  async updateFriendship(id: string, updates: Partial<Friendship>): Promise<Friendship> {
    const friendship = this.friendships.get(id);
    if (!friendship) throw new Error("Friendship not found");
    
    const updatedFriendship = { ...friendship, ...updates };
    this.friendships.set(id, updatedFriendship);
    return updatedFriendship;
  }

  async getUserFriends(userId: string): Promise<User[]> {
    const acceptedFriendships = Array.from(this.friendships.values())
      .filter(f => f.status === "accepted" && (f.requesterId === userId || f.addresseeId === userId));
    
    const friendIds = acceptedFriendships.map(f => 
      f.requesterId === userId ? f.addresseeId : f.requesterId
    );

    return friendIds.map(id => this.users.get(id)).filter(Boolean) as User[];
  }

  async getPendingFriendRequests(userId: string): Promise<(Friendship & { requester: User })[]> {
    const pendingRequests = Array.from(this.friendships.values())
      .filter(f => f.status === "pending" && f.addresseeId === userId);
    
    return pendingRequests.map(friendship => {
      const requester = this.users.get(friendship.requesterId)!;
      return { ...friendship, requester };
    });
  }

  async getStudySession(id: string): Promise<StudySession | undefined> {
    return this.studySessions.get(id);
  }

  async createStudySession(session: InsertStudySession & { userId: string }): Promise<StudySession> {
    const newSession: StudySession = {
      id: randomUUID(),
      subject: null,
      notes: null,
      tags: null,
      photoProofUrl: null,
      isActive: true,
      isPaused: false,
      pausedAt: null,
      totalPausedTime: 0,
      startedAt: new Date(),
      completedAt: null,
      ...session
    };
    this.studySessions.set(newSession.id, newSession);
    return newSession;
  }

  async updateStudySession(id: string, updates: UpdateStudySession): Promise<StudySession> {
    const session = this.studySessions.get(id);
    if (!session) throw new Error("Study session not found");
    
    const updatedSession = { ...session, ...updates };
    this.studySessions.set(id, updatedSession);
    return updatedSession;
  }

  async getUserSessions(userId: string): Promise<StudySession[]> {
    return Array.from(this.studySessions.values())
      .filter(session => session.userId === userId)
      .sort((a, b) => {
        const dateA = a.startedAt ? new Date(a.startedAt).getTime() : 0;
        const dateB = b.startedAt ? new Date(b.startedAt).getTime() : 0;
        return dateB - dateA;
      });
  }

  async getActiveSession(userId: string): Promise<StudySession | undefined> {
    return Array.from(this.studySessions.values())
      .find(session => session.userId === userId && session.isActive);
  }

  async getAllSessions(): Promise<StudySession[]> {
    return Array.from(this.studySessions.values());
  }

  async pauseSession(id: string): Promise<StudySession> {
    const session = this.studySessions.get(id);
    if (!session) throw new Error("Study session not found");
    
    const pausedSession = {
      ...session,
      isPaused: true,
      pausedAt: new Date()
    };
    
    this.studySessions.set(id, pausedSession);
    return pausedSession;
  }

  async resumeSession(id: string): Promise<StudySession> {
    const session = this.studySessions.get(id);
    if (!session) throw new Error("Study session not found");
    
    // Calculate the time spent paused and add to total
    let totalPausedTime = session.totalPausedTime || 0;
    if (session.pausedAt) {
      const pausedDuration = Math.floor((new Date().getTime() - session.pausedAt.getTime()) / 1000);
      totalPausedTime += pausedDuration;
    }
    
    const resumedSession = {
      ...session,
      isPaused: false,
      pausedAt: null,
      totalPausedTime
    };
    
    this.studySessions.set(id, resumedSession);
    return resumedSession;
  }

  async completeSession(id: string): Promise<StudySession> {
    const session = this.studySessions.get(id);
    if (!session) throw new Error("Study session not found");
    
    const completedAt = new Date();
    
    // If session was paused when completed, add the final pause time
    let totalPausedTime = session.totalPausedTime || 0;
    if (session.isPaused && session.pausedAt) {
      const pausedDuration = Math.floor((completedAt.getTime() - session.pausedAt.getTime()) / 1000);
      totalPausedTime += pausedDuration;
    }
    
    // Calculate actual study time (total elapsed time minus paused time)
    const totalElapsedSeconds = Math.floor((completedAt.getTime() - session.startedAt.getTime()) / 1000);
    const actualStudySeconds = Math.max(1, totalElapsedSeconds - totalPausedTime); // Minimum 1 second
    const actualStudyMinutes = actualStudySeconds / 60; // Convert to minutes (decimal)
    
    const completedSession = {
      ...session,
      isActive: false,
      isPaused: false,
      totalPausedTime,
      completedAt,
      // Update duration to reflect actual study time
      durationMinutes: actualStudyMinutes
    };
    
    this.studySessions.set(id, completedSession);
    
    // Update user stats with actual study time
    const user = this.users.get(session.userId);
    if (user) {
      const updatedUser = {
        ...user,
        totalMinutes: (user.totalMinutes || 0) + actualStudyMinutes,
        currentStreak: (user.currentStreak || 0) + 1
      };
      updatedUser.maxStreak = Math.max(updatedUser.maxStreak || 0, updatedUser.currentStreak);
      this.users.set(session.userId, updatedUser);
      
      // Update weekly stats with actual study time
      await this.updateWeeklyStats(session.userId, actualStudyMinutes);
    }
    
    return completedSession;
  }

  async getWeeklyLeaderboard(weekStart: Date): Promise<(WeeklyLeaderboard & { user: User })[]> {
    const leaderboards = Array.from(this.weeklyLeaderboards.values())
      .filter(lb => lb.weekStart.getTime() === weekStart.getTime())
      .sort((a, b) => (b.weeklyMinutes || 0) - (a.weeklyMinutes || 0));
    
    return leaderboards.map((lb, index) => {
      const user = this.users.get(lb.userId)!;
      return { ...lb, user, rank: index + 1 };
    });
  }

  async updateWeeklyStats(userId: string, minutes: number): Promise<void> {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const existing = Array.from(this.weeklyLeaderboards.values())
      .find(lb => lb.userId === userId && lb.weekStart.getTime() === weekStart.getTime());

    if (existing) {
      const updated = { ...existing, weeklyMinutes: (existing.weeklyMinutes || 0) + minutes };
      this.weeklyLeaderboards.set(existing.id, updated);
    } else {
      const newLeaderboard: WeeklyLeaderboard = {
        id: randomUUID(),
        userId,
        weekStart,
        weeklyMinutes: minutes,
        rank: null
      };
      this.weeklyLeaderboards.set(newLeaderboard.id, newLeaderboard);
    }
  }
}

export const storage = new MemStorage();
