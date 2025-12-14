import classnames from "classnames";
import styles from "./skeleton.module.less";

// --- 1. 藏品详情骨架组件 ---
const CardDetailSkeleton = () => {
  return (
    <div className={classnames(styles["sk-page"], styles["sk-detail-page"])}>
      <div className={styles["sk-scroll-content"]} style={{ paddingBottom: 80 }}>
        {/* 大图卡片 */}
        <div className={classnames(styles["sk-bone"], styles["sk-detail-card"])}>
          <div className={styles["sk-detail-card-tag"]}></div>
        </div>

        {/* 标题区 */}
        <div
          className={classnames(styles["sk-flex"], styles["sk-items-center"], styles["sk-gap-sm"], styles["sk-mb-sm"])}
        >
          <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 60, height: 24 }}></div>
          <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 80, height: 24 }}></div>
        </div>
        <div
          className={classnames(styles["sk-bone"], styles["sk-text"], styles["sk-mb-sm"])}
          style={{ width: "70%", height: 32 }}
        ></div>

        {/* 描述信息 */}
        <div
          className={classnames(styles["sk-flex"], styles["sk-justify-between"], styles["sk-items-center"])}
          style={{ marginTop: 16 }}
        >
          <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: "30%" }}></div>
          <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 60 }}></div>
        </div>

        <div style={{ height: 1, background: "#eee", width: "100%", margin: "24px 0" }}></div>

        {/* 详情段落 */}
        <div
          className={classnames(
            styles["sk-flex"],
            styles["sk-justify-between"],
            styles["sk-items-center"],
            styles["sk-mb-md"]
          )}
        >
          <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 100, height: 24 }}></div>
          <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 60 }}></div>
        </div>
        <div
          className={classnames(styles["sk-bone"], styles["sk-rect"])}
          style={{ height: 120, borderRadius: 12 }}
        ></div>
      </div>

      {/* 底部购买栏 */}
      <div className={styles["sk-detail-footer"]}>
        <div style={{ width: "30%" }}>
          <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 80, height: 32 }}></div>
        </div>
        <div style={{ width: "65%" }}>
          <div
            className={classnames(styles["sk-bone"], styles["sk-rect"])}
            style={{ height: 48, borderRadius: 24, backgroundColor: "#ffe5e5" }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default CardDetailSkeleton;
