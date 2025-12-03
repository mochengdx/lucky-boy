import classnames from "classnames";
import styles from "./skeleton.module.less";

// --- 3. 日历/首页骨架组件 ---
const DashboardSkeleton = () => {
  return (
    <div className={classnames(styles["sk-page"], styles["sk-dash-page"])}>
      {/* 日历部分 */}
      <div className={styles["sk-dash-calendar"]}>
        <div
          className={classnames(
            styles["sk-flex"],
            styles["sk-justify-between"],
            styles["sk-mb-md"],
            styles["sk-items-center"]
          )}
          style={{ padding: "0 16px" }}
        >
          <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 100, height: 24 }}></div>
          <div className={classnames(styles["sk-flex"], styles["sk-items-center"], styles["sk-gap-sm"])}>
            <div
              className={classnames(styles["sk-bone"], styles["sk-text"])}
              style={{ width: 60, height: 24, borderRadius: 12 }}
            ></div>
            <div className={classnames(styles["sk-bone"], styles["sk-circle"])} style={{ width: 24, height: 24 }}></div>
          </div>
        </div>
        {/* 星期行 */}
        <div className={styles["sk-dash-week-row"]}>
          {[...Array(7)].map((_, i) => (
            <div key={i} className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 20 }}></div>
          ))}
        </div>
        {/* 日期行 */}
        <div className={classnames(styles["sk-dash-week-row"], styles["sk-items-center"])}>
          {[...Array(7)].map((_, i) => (
            <div key={i} className={styles["sk-dash-day-item"]}>
              <div className={styles["sk-dash-day-circle"]} style={{ background: i === 2 ? "#ddd" : "transparent" }}>
                <div
                  className={classnames(styles["sk-bone"], styles["sk-circle"])}
                  style={{ width: 16, height: 16 }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 卡片区 */}
      <div className={styles["sk-dash-card"]}>
        <div
          className={classnames(styles["sk-bone"], styles["sk-text"], styles["sk-mb-sm"])}
          style={{ width: 160, height: 32 }}
        ></div>
        <div
          className={classnames(styles["sk-bone"], styles["sk-text"], styles["sk-mb-lg"])}
          style={{ width: 100 }}
        ></div>

        {/* 图标 Grid */}
        <div className={styles["sk-dash-grid-icons"]}>
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className={classnames(
                styles["sk-flex"],
                styles["sk-flex-col"],
                styles["sk-items-center"],
                styles["sk-gap-sm"]
              )}
            >
              <div
                className={classnames(styles["sk-bone"], styles["sk-circle"])}
                style={{ width: 40, height: 40 }}
              ></div>
              <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 30, height: 10 }}></div>
            </div>
          ))}
        </div>
      </div>

      {/* Banner */}
      <div className={styles["sk-mb-lg"]} style={{ padding: "0 16px" }}>
        <div className={classnames(styles["sk-bone"], styles["sk-rect"])} style={{ height: 60, opacity: 0.6 }}></div>
      </div>

      {/* 底部列表 */}
      <div className={styles["sk-dash-list"]}>
        <div
          className={classnames(styles["sk-bone"], styles["sk-text"], styles["sk-mb-md"])}
          style={{ width: 80, height: 20 }}
        ></div>
        <div
          className={classnames(styles["sk-flex"], styles["sk-items-center"])}
          style={{ padding: 12, background: "#f9f9f9", borderRadius: 12 }}
        >
          <div className={styles["sk-flex-1"]}>
            <div
              className={classnames(styles["sk-bone"], styles["sk-text"], styles["sk-mb-sm"])}
              style={{ width: "70%", height: 20 }}
            ></div>
            <div
              className={classnames(styles["sk-bone"], styles["sk-text"])}
              style={{ width: "40%", height: 12 }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSkeleton;
