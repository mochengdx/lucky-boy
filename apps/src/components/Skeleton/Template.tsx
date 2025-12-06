// --- 模拟 classnames 库的工具函数 ---
const classNames = (...args) => args.filter(Boolean).join(" ");

// --- CSS 样式定义 (模拟 Less 编译后的结果) ---
const styles = `
  /* --- 变量定义 (Less Variables) --- */
  :root {
    --sk-bg-card: #f9f9f9;
    --sk-bg-form: #fbfbfb;
    --sk-bg-dashboard: #f8f5f2;
    --sk-bg-leaderboard: #fdfaf5;
    --sk-bg-shop: #eae6df;
    
    --sk-color-bone: #e0e0e0;
    --sk-color-highlight: #f5f5f5;
    
    --safe-area-top: 64px;
  }

  /* --- 基础重置 --- */
  * { box-sizing: border-box; }

  .app-container {
    display: flex;
    flex-wrap: wrap;
    gap: 40px;
    justify-content: center;
    padding: 40px;
    background-color: #1a1a1a;
    min-height: 100vh;
    font-family: -apple-system, sans-serif;
  }

  /* --- 容器外壳 (模拟手机) --- */
  .phone-frame {
    width: 320px;
    height: 640px;
    background: white;
    border-radius: 12px;
    position: relative;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .label-title {
    position: absolute;
    bottom: -30px;
    left: 0;
    width: 100%;
    text-align: center;
    color: #888;
    font-size: 14px;
    font-weight: 500;
  }

  /* --- 骨架屏基础动画 (Mixin) --- */
  @keyframes sk-shimmer {
    0% { opacity: 1; }
    50% { opacity: 0.6; }
    100% { opacity: 1; }
  }

  /* --- 通用原子类 (Primitives) --- */
  .sk-page {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding-top: var(--safe-area-top);
    overflow: hidden;
  }

  .sk-scroll-content {
    flex: 1;
    overflow: hidden; /* 禁止滚动 */
    padding: 0 16px;
    padding-bottom: 24px;
  }

  /* 基础骨架块 */
  .sk-bone {
    background-color: var(--sk-color-bone);
    animation: sk-shimmer 1.5s infinite ease-in-out;
  }

  .sk-circle {
    border-radius: 50%;
    flex-shrink: 0;
  }

  .sk-rect {
    border-radius: 8px;
    width: 100%;
  }

  .sk-text {
    border-radius: 4px;
    height: 16px;
    width: 100%;
  }

  /* 工具类 */
  .sk-flex { display: flex; }
  .sk-flex-col { flex-direction: column; }
  .sk-items-center { align-items: center; }
  .sk-justify-between { justify-content: space-between; }
  .sk-justify-center { justify-content: center; }
  .sk-gap-sm { gap: 8px; }
  .sk-gap-md { gap: 16px; }
  .sk-mb-sm { margin-bottom: 8px; }
  .sk-mb-md { margin-bottom: 16px; }
  .sk-mb-lg { margin-bottom: 24px; }
  .sk-w-full { width: 100%; }

  /* --- 组件 1: 藏品详情 (Detail) --- */
  .sk-detail-page { background-color: var(--sk-bg-card); }
  
  .sk-detail-card {
    width: 100%;
    aspect-ratio: 3/4;
    border-radius: 12px;
    margin-bottom: 24px;
    position: relative;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }
  .sk-detail-card-tag {
    position: absolute;
    top: 16px; left: 16px;
    width: 30%; height: 16px;
    background: rgba(0,0,0,0.1);
    border-radius: 4px;
  }
  
  .sk-detail-footer {
    position: absolute;
    bottom: 0; left: 0; right: 0;
    background: white;
    border-top: 1px solid #eee;
    padding: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  /* --- 组件 2: 表单 (Form) --- */
  .sk-form-page { background-color: var(--sk-bg-form); }
  
  .sk-form-input-box {
    padding: 16px;
    margin-bottom: 24px;
    border: 1px solid #eee;
    border-radius: 12px;
  }
  
  .sk-form-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-bottom: 24px;
  }

  /* --- 组件 3: 首页/日历 (Dashboard) --- */
  .sk-dash-page { background-color: var(--sk-bg-dashboard); }
  
  .sk-dash-calendar {
    margin-bottom: 16px;
  }
  .sk-dash-week-row {
    display: flex; 
    justify-content: space-between;
    margin-bottom: 8px;
    padding: 0 8px;
  }
  .sk-dash-day-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
  }
  .sk-dash-day-circle {
    width: 32px; height: 32px;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
  }
  
  .sk-dash-card {
    background: white;
    margin: 0 16px 24px 16px;
    border-radius: 12px;
    padding: 24px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  }
  
  .sk-dash-grid-icons {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
  }
  
  .sk-dash-list {
    background: white;
    border-top-left-radius: 20px;
    border-top-right-radius: 20px;
    flex: 1;
    padding: 16px;
  }

  /* --- 组件 4: 排行榜 (Leaderboard) --- */
  .sk-rank-page { background-color: var(--sk-bg-leaderboard); }
  
  .sk-rank-podium {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    gap: 16px;
    height: 160px;
    margin-bottom: 24px;
    padding: 0 16px;
  }
  .sk-rank-col {
    display: flex; flex-direction: column; align-items: center;
    width: 30%;
  }
  .sk-rank-base {
    width: 100%;
    background: white;
    border-top-left-radius: 8px;
    border-top-right-radius: 8px;
    display: flex; flex-direction: column; align-items: center;
    padding: 8px;
  }
  
  .sk-rank-list {
    background: white;
    flex: 1;
  }
  .sk-rank-item {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    border-bottom: 1px solid #f5f5f5;
  }

  /* --- 组件 5: 商城 (Shop) --- */
  .sk-shop-page { background-color: var(--sk-bg-shop); }
  
  .sk-shop-header {
    padding: 0 16px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-bottom: 16px;
  }
  
  .sk-shop-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    padding-bottom: 24px;
  }
  .sk-shop-item {
    background: #f5f2ed;
    border-radius: 12px;
    padding: 10px;
    display: flex;
    flex-direction: column;
  }
`;

// --- 1. 藏品详情骨架组件 ---
const SkeletonDetail = () => {
  return (
    <div className={classNames("sk-page", "sk-detail-page")}>
      <div className="sk-scroll-content" style={{ paddingBottom: 80 }}>
        {/* 大图卡片 */}
        <div className={classNames("sk-bone", "sk-detail-card")}>
          <div className="sk-detail-card-tag"></div>
        </div>

        {/* 标题区 */}
        <div className={classNames("sk-flex", "sk-items-center", "sk-gap-sm", "sk-mb-sm")}>
          <div className={classNames("sk-bone", "sk-text")} style={{ width: 60, height: 24 }}></div>
          <div className={classNames("sk-bone", "sk-text")} style={{ width: 80, height: 24 }}></div>
        </div>
        <div className={classNames("sk-bone", "sk-text", "sk-mb-sm")} style={{ width: "70%", height: 32 }}></div>

        {/* 描述信息 */}
        <div className={classNames("sk-flex", "sk-justify-between", "sk-items-center")} style={{ marginTop: 16 }}>
          <div className={classNames("sk-bone", "sk-text")} style={{ width: "30%" }}></div>
          <div className={classNames("sk-bone", "sk-text")} style={{ width: 60 }}></div>
        </div>

        <div style={{ height: 1, background: "#eee", width: "100%", margin: "24px 0" }}></div>

        {/* 详情段落 */}
        <div className={classNames("sk-flex", "sk-justify-between", "sk-items-center", "sk-mb-md")}>
          <div className={classNames("sk-bone", "sk-text")} style={{ width: 100, height: 24 }}></div>
          <div className={classNames("sk-bone", "sk-text")} style={{ width: 60 }}></div>
        </div>
        <div className={classNames("sk-bone", "sk-rect")} style={{ height: 120, borderRadius: 12 }}></div>
      </div>

      {/* 底部购买栏 */}
      <div className="sk-detail-footer">
        <div style={{ width: "30%" }}>
          <div className={classNames("sk-bone", "sk-text")} style={{ width: 80, height: 32 }}></div>
        </div>
        <div style={{ width: "65%" }}>
          <div
            className={classNames("sk-bone", "sk-rect")}
            style={{ height: 48, borderRadius: 24, backgroundColor: "#ffe5e5" }}
          ></div>
        </div>
      </div>
    </div>
  );
};

// --- 2. 表单输入骨架组件 ---
const SkeletonForm = () => {
  return (
    <div className={classNames("sk-page", "sk-form-page")}>
      <div className={classNames("sk-flex", "sk-flex-col", "sk-w-full")} style={{ padding: 16, flex: 1 }}>
        {/* 输入框区域 */}
        <div className="sk-form-input-box">
          <div
            className={classNames("sk-bone", "sk-text", "sk-mb-md")}
            style={{ width: 150, height: 24, backgroundColor: "#ddd" }}
          ></div>
          <div style={{ height: 150 }}></div>
        </div>

        {/* 标签 Grid */}
        <div className="sk-form-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className={classNames("sk-bone", "sk-rect")} style={{ height: 32, borderRadius: 16 }}></div>
          ))}
        </div>

        {/* 列表选项 */}
        <div className={classNames("sk-flex", "sk-flex-col", "sk-gap-md")} style={{ padding: "0 8px" }}>
          <div className={classNames("sk-flex", "sk-justify-between", "sk-items-center")}>
            <div className={classNames("sk-bone", "sk-text")} style={{ width: 50, height: 20 }}></div>
            <div className={classNames("sk-bone", "sk-text")} style={{ width: 180, height: 20 }}></div>
          </div>
          <div className={classNames("sk-flex", "sk-justify-between", "sk-items-center")}>
            <div className={classNames("sk-bone", "sk-text")} style={{ width: 50, height: 20 }}></div>
            <div className={classNames("sk-bone", "sk-text")} style={{ width: 120, height: 20 }}></div>
          </div>
        </div>

        {/* 底部按钮 */}
        <div className="sk-mb-md" style={{ marginTop: "auto" }}>
          <div
            className={classNames("sk-bone", "sk-rect")}
            style={{ height: 56, borderRadius: 28, backgroundColor: "#9e2a2b", opacity: 0.2 }}
          ></div>
        </div>
      </div>
    </div>
  );
};

// --- 3. 日历/首页骨架组件 ---
const SkeletonDashboard = () => {
  return (
    <div className={classNames("sk-page", "sk-dash-page")}>
      {/* 日历部分 */}
      <div className="sk-dash-calendar">
        <div
          className={classNames("sk-flex", "sk-justify-between", "sk-mb-md", "sk-items-center")}
          style={{ padding: "0 16px" }}
        >
          <div className={classNames("sk-bone", "sk-text")} style={{ width: 100, height: 24 }}></div>
          <div className={classNames("sk-flex", "sk-items-center", "sk-gap-sm")}>
            <div className={classNames("sk-bone", "sk-text")} style={{ width: 60, height: 24, borderRadius: 12 }}></div>
            <div className={classNames("sk-bone", "sk-circle")} style={{ width: 24, height: 24 }}></div>
          </div>
        </div>
        {/* 星期行 */}
        <div className="sk-dash-week-row">
          {[...Array(7)].map((_, i) => (
            <div key={i} className={classNames("sk-bone", "sk-text")} style={{ width: 20 }}></div>
          ))}
        </div>
        {/* 日期行 */}
        <div className={classNames("sk-dash-week-row", "sk-items-center")}>
          {[...Array(7)].map((_, i) => (
            <div key={i} className="sk-dash-day-item">
              <div className="sk-dash-day-circle" style={{ background: i === 2 ? "#ddd" : "transparent" }}>
                <div className={classNames("sk-bone", "sk-circle")} style={{ width: 16, height: 16 }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 卡片区 */}
      <div className="sk-dash-card">
        <div className={classNames("sk-bone", "sk-text", "sk-mb-sm")} style={{ width: 160, height: 32 }}></div>
        <div className={classNames("sk-bone", "sk-text", "sk-mb-lg")} style={{ width: 100 }}></div>

        {/* 图标 Grid */}
        <div className="sk-dash-grid-icons">
          {[...Array(5)].map((_, i) => (
            <div key={i} className={classNames("sk-flex", "sk-flex-col", "sk-items-center", "sk-gap-sm")}>
              <div className={classNames("sk-bone", "sk-circle")} style={{ width: 40, height: 40 }}></div>
              <div className={classNames("sk-bone", "sk-text")} style={{ width: 30, height: 10 }}></div>
            </div>
          ))}
        </div>
      </div>

      {/* Banner */}
      <div className="sk-mb-lg" style={{ padding: "0 16px" }}>
        <div className={classNames("sk-bone", "sk-rect")} style={{ height: 60, opacity: 0.6 }}></div>
      </div>

      {/* 底部列表 */}
      <div className="sk-dash-list">
        <div className={classNames("sk-bone", "sk-text", "sk-mb-md")} style={{ width: 80, height: 20 }}></div>
        <div
          className={classNames("sk-flex", "sk-items-center", "sk-gap-md")}
          style={{ padding: 12, background: "#f9f9f9", borderRadius: 12 }}
        >
          <div className="sk-flex-1">
            <div className={classNames("sk-bone", "sk-text", "sk-mb-sm")} style={{ width: "70%", height: 20 }}></div>
            <div className={classNames("sk-bone", "sk-text")} style={{ width: "40%", height: 12 }}></div>
          </div>
          <div className={classNames("sk-bone", "sk-rect")} style={{ width: 60, height: 30, borderRadius: 15 }}></div>
        </div>
      </div>
    </div>
  );
};

// --- 4. 排行榜骨架组件 ---
const SkeletonLeaderboard = () => {
  return (
    <div className={classNames("sk-page", "sk-rank-page")}>
      <div className="sk-mb-lg" style={{ padding: "0 16px" }}>
        <div className={classNames("sk-flex", "sk-justify-between", "sk-mb-sm")}>
          <div className={classNames("sk-bone", "sk-text")} style={{ width: "50%" }}></div>
          <div className={classNames("sk-bone", "sk-text")} style={{ width: 60, height: 24, borderRadius: 12 }}></div>
        </div>
        <div
          className={classNames("sk-bone", "sk-text", "sk-mb-sm")}
          style={{ width: "80%", height: 32, backgroundColor: "#d4a373", opacity: 0.2 }}
        ></div>
        <div className={classNames("sk-bone", "sk-text")} style={{ width: "60%" }}></div>
      </div>

      {/* 领奖台 */}
      <div className="sk-rank-podium">
        {/* 第二名 */}
        <div className="sk-rank-col">
          <div
            className={classNames("sk-bone", "sk-circle", "sk-mb-sm")}
            style={{ width: 50, height: 50, border: "2px solid #ddd" }}
          ></div>
          <div className="sk-rank-base" style={{ height: 90 }}>
            <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#ccc", marginBottom: 4 }}></div>
            <div className={classNames("sk-bone", "sk-text")} style={{ width: 40, height: 10 }}></div>
          </div>
        </div>
        {/* 第一名 */}
        <div className="sk-rank-col" style={{ zIndex: 2 }}>
          <div
            className={classNames("sk-bone", "sk-circle", "sk-mb-sm")}
            style={{ width: 60, height: 60, border: "4px solid #fae1dd" }}
          ></div>
          <div className="sk-rank-base" style={{ height: 110, boxShadow: "0 -2px 10px rgba(0,0,0,0.05)" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#ffca3a", marginBottom: 4 }}></div>
            <div className={classNames("sk-bone", "sk-text")} style={{ width: 50, height: 12 }}></div>
          </div>
        </div>
        {/* 第三名 */}
        <div className="sk-rank-col">
          <div
            className={classNames("sk-bone", "sk-circle", "sk-mb-sm")}
            style={{ width: 50, height: 50, border: "2px solid #ddd" }}
          ></div>
          <div className="sk-rank-base" style={{ height: 70 }}>
            <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#ccc", marginBottom: 4 }}></div>
            <div className={classNames("sk-bone", "sk-text")} style={{ width: 40, height: 10 }}></div>
          </div>
        </div>
      </div>

      {/* 列表头部 */}
      <div className={classNames("sk-flex", "sk-mb-sm")} style={{ padding: "0 16px", fontSize: 12, color: "#ccc" }}>
        <div style={{ width: 40 }}>Rank</div>
        <div className="sk-flex-1">User</div>
        <div style={{ width: 60, textAlign: "right" }}>Score</div>
      </div>

      {/* 列表 */}
      <div className="sk-rank-list">
        {[4, 5, 6, 7].map((i) => (
          <div key={i} className="sk-rank-item">
            <div style={{ width: 40, color: "#ddd", fontWeight: "bold", fontSize: 18 }}>{i}</div>
            <div className={classNames("sk-flex-1", "sk-flex", "sk-items-center", "sk-gap-sm")}>
              <div className={classNames("sk-bone", "sk-circle")} style={{ width: 36, height: 36 }}></div>
              <div className={classNames("sk-bone", "sk-text")} style={{ width: 80 }}></div>
            </div>
            <div className={classNames("sk-bone", "sk-text")} style={{ width: 60 }}></div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- 5. 商城骨架组件 ---
const SkeletonShop = () => {
  return (
    <div className={classNames("sk-page", "sk-shop-page")}>
      <div className="sk-shop-header">
        <div style={{ flex: 1 }}>
          <div
            className={classNames("sk-bone", "sk-text", "sk-mb-sm")}
            style={{ width: 120, height: 40, backgroundColor: "#8d7f70" }}
          ></div>
          <div className={classNames("sk-bone", "sk-text")} style={{ width: 80 }}></div>
        </div>
        <div
          className={classNames("sk-bone", "sk-text")}
          style={{ width: 70, height: 24, borderRadius: 12, backgroundColor: "#ddd" }}
        ></div>
      </div>

      <div className="sk-scroll-content">
        {/* Banner */}
        <div
          className={classNames("sk-bone", "sk-rect", "sk-mb-lg")}
          style={{ height: 100, borderRadius: 12, backgroundColor: "#dcd3ca" }}
        ></div>

        {/* 栏目标题 */}
        <div className={classNames("sk-bone", "sk-text", "sk-mb-md")} style={{ width: 140, height: 20 }}></div>

        {/* 双列商品 Grid */}
        <div className="sk-shop-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="sk-shop-item">
              {/* 商品图 */}
              <div className={classNames("sk-bone", "sk-rect", "sk-mb-sm")} style={{ height: 120 }}></div>
              {/* 标签 */}
              <div
                className={classNames("sk-bone", "sk-text")}
                style={{ width: 50, height: 14, marginBottom: 6, backgroundColor: "#e0d8cf" }}
              ></div>
              {/* 标题 */}
              <div className={classNames("sk-bone", "sk-text", "sk-mb-md")} style={{ width: "90%" }}></div>
              {/* 底部按钮 */}
              <div className={classNames("sk-flex", "sk-justify-center")} style={{ marginTop: "auto" }}>
                <div
                  className={classNames("sk-bone", "sk-rect")}
                  style={{ width: "70%", height: 24, borderRadius: 12, backgroundColor: "#bcaaa4", opacity: 0.6 }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- 主应用 ---
export default function App() {
  return (
    <>
      <style>{styles}</style>
      <div className="app-container">
        <div className="phone-frame">
          <SkeletonDetail />
          <div className="label-title">藏品详情 (Detail)</div>
        </div>

        <div className="phone-frame">
          <SkeletonForm />
          <div className="label-title">表单输入 (Form)</div>
        </div>

        <div className="phone-frame">
          <SkeletonDashboard />
          <div className="label-title">日历首页 (Dash)</div>
        </div>

        <div className="phone-frame">
          <SkeletonLeaderboard />
          <div className="label-title">排行榜 (Rank)</div>
        </div>

        <div className="phone-frame">
          <SkeletonShop />
          <div className="label-title">鲸贝商城 (Shop)</div>
        </div>
      </div>
    </>
  );
}
