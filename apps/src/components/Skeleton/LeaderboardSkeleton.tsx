import classnames from "classnames";
import styles from "./skeleton.module.less";

// --- 4. 排行榜骨架组件 ---
const LeaderboardSkeleton = () => {
  return (
    <div className={classnames(styles["sk-page"], styles["sk-rank-page"])}>
      <div className={styles["sk-mb-lg"]} style={{ padding: "0 16px" }}>
        <div className={classnames(styles["sk-flex"], styles["sk-justify-between"], styles["sk-mb-sm"])}>
          <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: "50%" }}></div>
          <div
            className={classnames(styles["sk-bone"], styles["sk-text"])}
            style={{ width: 60, height: 24, borderRadius: 12 }}
          ></div>
        </div>
        <div
          className={classnames(styles["sk-bone"], styles["sk-text"], styles["sk-mb-sm"])}
          style={{ width: "80%", height: 32, backgroundColor: "#d4a373", opacity: 0.2 }}
        ></div>
        <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: "60%" }}></div>
      </div>

      {/* 领奖台 */}
      <div className={styles["sk-rank-podium"]}>
        {/* 第二名 */}
        <div className={styles["sk-rank-col"]}>
          <div
            className={classnames(styles["sk-bone"], styles["sk-circle"], styles["sk-mb-sm"])}
            style={{ width: 50, height: 50, border: "2px solid #ddd" }}
          ></div>
          <div className={styles["sk-rank-base"]} style={{ height: 90 }}>
            <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#ccc", marginBottom: 4 }}></div>
            <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 40, height: 10 }}></div>
          </div>
        </div>
        {/* 第一名 */}
        <div className={styles["sk-rank-col"]} style={{ zIndex: 2 }}>
          <div
            className={classnames(styles["sk-bone"], styles["sk-circle"], styles["sk-mb-sm"])}
            style={{ width: 60, height: 60, border: "4px solid #fae1dd" }}
          ></div>
          <div className={styles["sk-rank-base"]} style={{ height: 110, boxShadow: "0 -2px 10px rgba(0,0,0,0.05)" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#ffca3a", marginBottom: 4 }}></div>
            <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 50, height: 12 }}></div>
          </div>
        </div>
        {/* 第三名 */}
        <div className={styles["sk-rank-col"]}>
          <div
            className={classnames(styles["sk-bone"], styles["sk-circle"], styles["sk-mb-sm"])}
            style={{ width: 50, height: 50, border: "2px solid #ddd" }}
          ></div>
          <div className={styles["sk-rank-base"]} style={{ height: 70 }}>
            <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#ccc", marginBottom: 4 }}></div>
            <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 40, height: 10 }}></div>
          </div>
        </div>
      </div>

      {/* 列表头部 */}
      <div
        className={classnames(styles["sk-flex"], styles["sk-mb-sm"])}
        style={{ padding: "0 16px", fontSize: 12, color: "#ccc" }}
      >
        <div style={{ width: 40 }}>Rank</div>
        <div className={styles["sk-flex-1"]}>User</div>
        <div style={{ width: 60, textAlign: "right" }}>Score</div>
      </div>

      {/* 列表 */}
      <div className={styles["sk-rank-list"]}>
        {[4, 5, 6, 7].map((i) => (
          <div key={i} className={styles["sk-rank-item"]}>
            <div style={{ width: 40, color: "#ddd", fontWeight: "bold", fontSize: 18 }}>{i}</div>
            <div
              className={classnames(
                styles["sk-flex-1"],
                styles["sk-flex"],
                styles["sk-items-center"],
                styles["sk-gap-sm"]
              )}
            >
              <div
                className={classnames(styles["sk-bone"], styles["sk-circle"])}
                style={{ width: 36, height: 36 }}
              ></div>
              <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 80 }}></div>
            </div>
            <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 60 }}></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LeaderboardSkeleton;
