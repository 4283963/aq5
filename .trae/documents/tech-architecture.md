## 1. 架构设计

```mermaid
graph TB
    subgraph "前端 (Pixi.js)"
        A["游戏大厅 UI"] --> B["Socket.IO Client"]
        C["游戏地图 Canvas"] --> B
        D["背包/鱼鉴面板"] --> B
        E["角色控制器"] --> C
        F["动画系统"] --> C
    end
    subgraph "后端 (Node.js + Express)"
        B <--> G["Socket.IO Server"]
        G --> H["房间管理器"]
        G --> I["钓鱼算法引擎"]
        G --> J["天气/时间系统"]
        H --> K["内存数据存储"]
        I --> K
    end
```

## 2. 技术说明
- 前端：HTML5 + Pixi.js@7 (Canvas 2D像素渲染) + Vite 构建
- 后端：Node.js + Express@4 + Socket.IO@4
- 数据存储：纯内存对象（无数据库，服务器重启数据清空）
- 构建/开发工具：Vite（前端热更新）、nodemon（后端热重启）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 游戏大厅页面（输入昵称、选择房间） |
| /game | 游戏主画面（Canvas + HUD） |

## 4. API定义 (Socket.IO 事件)

### 4.1 客户端 → 服务端事件
```typescript
interface ClientToServerEvents {
  "join-room": (data: { roomId: string; nickname: string }) => void;
  "leave-room": () => void;
  "player-move": (data: { x: number; y: number; direction: "up" | "down" | "left" | "right" }) => void;
  "start-fishing": (data: { x: number; y: number; direction: string }) => void;
  "stop-fishing": () => void;
}
```

### 4.2 服务端 → 客户端事件
```typescript
interface ServerToClientEvents {
  "room-joined": (data: { playerId: string; players: PlayerState[]; gameTime: GameTime; weather: Weather }) => void;
  "player-joined": (data: PlayerState) => void;
  "player-left": (data: { playerId: string }) => void;
  "player-moved": (data: { playerId: string; x: number; y: number; direction: string }) => void;
  "player-start-fishing": (data: { playerId: string; x: number; y: number }) => void;
  "fishing-result": (data: FishingResult) => void;
  "game-time-update": (data: GameTime) => void;
  "weather-change": (data: Weather) => void;
  "room-list": (data: RoomInfo[]) => void;
}

interface PlayerState {
  playerId: string;
  nickname: string;
  x: number;
  y: number;
  direction: "up" | "down" | "left" | "right";
  isFishing: boolean;
  color: string;
}

interface FishingResult {
  success: boolean;
  fish?: {
    id: string;
    name: string;
    rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
    weight: number;
    emoji: string;
  };
  weather: Weather;
  gameTime: GameTime;
}

interface GameTime {
  hour: number;
  minute: number;
  period: "dawn" | "day" | "dusk" | "night";
}

interface Weather {
  type: "sunny" | "cloudy" | "rainy" | "stormy";
  intensity: number;
}

interface RoomInfo {
  roomId: string;
  name: string;
  playerCount: number;
  maxPlayers: number;
}
```

## 5. 服务端架构图

```mermaid
graph LR
    subgraph "Socket.IO Handler"
        A["Connection Handler"] --> B["Room Manager"]
        A --> C["Fishing Engine"]
        A --> D["Game Loop"]
    end
    subgraph "Core Systems"
        B --> E["Room Store<br/>(内存Map)"]
        C --> F["Fish Database<br/>(内存Array)"]
        C --> G["Weather/Time System"]
        D --> G
    end
    subgraph "Data Layer"
        E --> H["In-Memory Store"]
        F --> H
    end
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "Room" {
        string roomId PK
        string name
        number maxPlayers
        number createdAt
    }
    "Player" {
        string playerId PK
        string nickname
        number x
        number y
        string direction
        boolean isFishing
        string color
        string roomId FK
    }
    "FishRecord" {
        string recordId PK
        string playerId FK
        string fishType FK
        number weight
        string weather
        number gameHour
        number caughtAt
    }
    "FishType" {
        string id PK
        string name
        string rarity
        number minWeight
        number maxWeight
        string emoji
        number baseCatchRate
    }
    "Room" ||--o{ "Player" : "contains"
    "Player" ||--o{ "FishRecord" : "catches"
    "FishType" ||--o{ "FishRecord" : "type"
```

### 6.2 钓鱼算法核心逻辑
- **基础成功率**：40%
- **时间修正**：黎明(+15%)、夜晚(+10%)、白天(±0%)、黄昏(+5%)
- **天气修正**：雨天(+20%)、雷雨(+30%)、阴天(+5%)、晴天(±0%)
- **稀有度权重**：普通(60%)、优良(25%)、稀有(10%)、史诗(4%)、传说(1%)
- **钓鱼等待时间**：3~8秒随机（受天气影响，雨天更快）
- **鱼种数量**：共20种鱼，按稀有度分布

### 6.3 天气系统
- 每10分钟随机切换天气（权重：晴天40%、阴天30%、雨天20%、雷雨10%）
- 天气切换时全房间广播

### 6.4 游戏时间
- 游戏内1小时 = 现实2分钟，一个完整日夜循环 = 48分钟
- 时段划分：黎明(5-7)、白天(7-17)、黄昏(17-19)、夜晚(19-5)
