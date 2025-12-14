import classnames from "classnames";
import styles from "./skeleton.module.less";

// --- 2. 表单输入骨架组件 ---
const FormSkeleton = () => {
  return (
    <div className={classnames(styles["sk-page"], styles["sk-form-page"])}>
      <div
        className={classnames(styles["sk-flex"], styles["sk-flex-col"], styles["sk-w-full"])}
        style={{ padding: 16, flex: 1 }}
      >
        {/* 输入框区域 */}
        <div className={styles["sk-form-input-box"]}>
          <div
            className={classnames(styles["sk-bone"], styles["sk-text"], styles["sk-mb-md"])}
            style={{ width: 150, height: 24, backgroundColor: "#ddd" }}
          ></div>
          <div style={{ height: 150 }}></div>
        </div>

        {/* 标签 Grid */}
        <div className={styles["sk-form-grid"]}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className={classnames(styles["sk-bone"], styles["sk-rect"])}
              style={{ height: 32, borderRadius: 16 }}
            ></div>
          ))}
        </div>

        {/* 列表选项 */}
        <div
          className={classnames(styles["sk-flex"], styles["sk-flex-col"], styles["sk-gap-md"])}
          style={{ padding: "0 8px" }}
        >
          <div className={classnames(styles["sk-flex"], styles["sk-justify-between"], styles["sk-items-center"])}>
            <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 50, height: 20 }}></div>
            <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 180, height: 20 }}></div>
          </div>
          <div className={classnames(styles["sk-flex"], styles["sk-justify-between"], styles["sk-items-center"])}>
            <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 50, height: 20 }}></div>
            <div className={classnames(styles["sk-bone"], styles["sk-text"])} style={{ width: 120, height: 20 }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormSkeleton;
