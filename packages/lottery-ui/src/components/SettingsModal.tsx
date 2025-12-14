import { useState } from "react";
import type { BaseLotteryConfig, LotteryTextConfig } from "../types";

interface SettingsModalProps<TConfig extends BaseLotteryConfig> {
  config: TConfig;
  onUpdateConfig: (config: Partial<TConfig>) => void;
  onClose: () => void;
  onReset: () => void;
  renderExtra?: (config: TConfig, onUpdate: (c: Partial<TConfig>) => void) => React.ReactNode;
}

export const SettingsModal = <TConfig extends BaseLotteryConfig>({
  config,
  onUpdateConfig,
  onClose,
  onReset,
  renderExtra
}: SettingsModalProps<TConfig>) => {
  const [activeTab, setActiveTab] = useState<"general" | "text" | "extra">("general");

  const handleTextChange = (key: keyof LotteryTextConfig, value: string) => {
    onUpdateConfig({
      text: {
        ...config.text,
        [key]: value
      }
    } as Partial<TConfig>);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-planet-panel border border-gray-700 rounded-xl max-w-xl w-full mx-4 flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-2xl font-bold text-white">⚙ 设置</h2>
          <div className="flex bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setActiveTab("general")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
                activeTab === "general" ? "bg-gray-600 text-white shadow" : "text-gray-400 hover:text-white"
              }`}
            >
              通用
            </button>
            <button
              onClick={() => setActiveTab("text")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
                activeTab === "text" ? "bg-gray-600 text-white shadow" : "text-gray-400 hover:text-white"
              }`}
            >
              文案
            </button>
            {renderExtra && (
              <button
                onClick={() => setActiveTab("extra")}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition ${
                  activeTab === "extra" ? "bg-gray-600 text-white shadow" : "text-gray-400 hover:text-white"
                }`}
              >
                扩展
              </button>
            )}
          </div>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {activeTab === "general" && (
            <>
              {/* Auto Start Toggle */}
              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                <label className="text-sm font-medium text-gray-300">展示结束后自动开始下一轮</label>
                <input
                  type="checkbox"
                  checked={config.autoStartNextRound}
                  onChange={(e) => onUpdateConfig({ autoStartNextRound: e.target.checked } as Partial<TConfig>)}
                  className="h-5 w-5 accent-planet-primary"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg mt-2">
                <label className="text-sm font-medium text-gray-300">显示截图/录屏工具</label>
                <input
                  type="checkbox"
                  checked={config.showTools}
                  onChange={(e) => onUpdateConfig({ showTools: e.target.checked } as Partial<TConfig>)}
                  className="h-5 w-5 accent-planet-primary"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg mt-2">
                <label className="text-sm font-medium text-gray-300">显示快捷提示</label>
                <input
                  type="checkbox"
                  checked={config.showHelper}
                  onChange={(e) => onUpdateConfig({ showHelper: e.target.checked } as Partial<TConfig>)}
                  className="h-5 w-5 accent-planet-primary"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg mt-2">
                <label className="text-sm font-medium text-gray-300">允许手动交互 (旋转星球)</label>
                <input
                  type="checkbox"
                  checked={config.allowInteraction}
                  onChange={(e) => onUpdateConfig({ allowInteraction: e.target.checked } as Partial<TConfig>)}
                  className="h-5 w-5 accent-planet-primary"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg mt-2">
                <label className="text-sm font-medium text-gray-300">结果弹窗显示“自动开始”按钮</label>
                <input
                  type="checkbox"
                  checked={config.showResultAutoButton}
                  onChange={(e) => onUpdateConfig({ showResultAutoButton: e.target.checked } as Partial<TConfig>)}
                  className="h-5 w-5 accent-planet-primary"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg mt-2">
                <label className="text-sm font-medium text-gray-300">结果弹窗显示“下一轮”按钮</label>
                <input
                  type="checkbox"
                  checked={config.showResultNextButton}
                  onChange={(e) => onUpdateConfig({ showResultNextButton: e.target.checked } as Partial<TConfig>)}
                  className="h-5 w-5 accent-planet-primary"
                />
              </div>

              {/* Remote Data URL Input */}
              <div className="space-y-2 mt-2 p-3 bg-gray-800 rounded-lg">
                <label className="text-sm font-medium text-gray-300">远端用户数据链接</label>
                <input
                  type="text"
                  value={config.remoteUsersUrl || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdateConfig({ remoteUsersUrl: val } as Partial<TConfig>);
                  }}
                  placeholder="https://example.com/users.json"
                  className={`w-full bg-gray-900 border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-planet-primary ${
                    config.remoteUsersUrl && !/^https?:\/\/.+/.test(config.remoteUsersUrl)
                      ? "border-red-500"
                      : "border-gray-700"
                  }`}
                />
                {config.remoteUsersUrl && !/^https?:\/\/.+/.test(config.remoteUsersUrl) && (
                  <p className="text-xs text-red-400">请输入以 http/https 开头的有效链接</p>
                )}
                <p className="text-xs text-gray-500">用于拉取远端抽奖名单的 JSON 数据</p>
              </div>

              {/* BGM URL Input */}
              <div className="space-y-2 mt-2 p-3 bg-gray-800 rounded-lg">
                <label className="text-sm font-medium text-gray-300">背景音乐链接 (BGM)</label>
                <input
                  type="text"
                  value={config.bgmUrl || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    // Allow empty or validate URL
                    onUpdateConfig({ bgmUrl: val } as Partial<TConfig>);
                  }}
                  placeholder="https://example.com/music.mp3"
                  className={`w-full bg-gray-900 border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-planet-primary ${
                    config.bgmUrl && !/^https?:\/\/.+/.test(config.bgmUrl) ? "border-red-500" : "border-gray-700"
                  }`}
                />
                {config.bgmUrl && !/^https?:\/\/.+/.test(config.bgmUrl) && (
                  <p className="text-xs text-red-400">请输入有效的网络地址 (http/https)</p>
                )}
                <p className="text-xs text-gray-500">支持 mp3, wav, ogg 等格式的网络地址</p>
              </div>

              {/* Atmosphere Image URL Input */}
              <div className="space-y-2 mt-2 p-3 bg-gray-800 rounded-lg">
                <label className="text-sm font-medium text-gray-300">氛围图链接</label>
                <input
                  type="text"
                  value={config.atmosphereUrl || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdateConfig({ atmosphereUrl: val } as Partial<TConfig>);
                  }}
                  placeholder="https://example.com/image.png"
                  className={`w-full bg-gray-900 border rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-planet-primary ${
                    config.atmosphereUrl && !/^https?:\/\/.+/.test(config.atmosphereUrl)
                      ? "border-red-500"
                      : "border-gray-700"
                  }`}
                />
                {config.atmosphereUrl && !/^https?:\/\/.+/.test(config.atmosphereUrl) && (
                  <p className="text-xs text-red-400">请输入有效的网络地址 (http/https)</p>
                )}
                <p className="text-xs text-gray-500">支持 png, jpg, gif 等格式的网络地址</p>
              </div>

              {/* Background Settings */}
              <div className="space-y-2 mt-2 p-3 bg-gray-800 rounded-lg">
                <label className="text-sm font-medium text-gray-300">背景图片链接</label>
                <input
                  type="text"
                  value={config.backgroundImageUrl || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    onUpdateConfig({ backgroundImageUrl: val } as Partial<TConfig>);
                  }}
                  placeholder="https://example.com/bg.jpg"
                  className="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-planet-primary"
                />
                <p className="text-xs text-gray-500">设置背景图片，将覆盖背景颜色</p>
              </div>

              <div className="space-y-2 mt-2 p-3 bg-gray-800 rounded-lg">
                <label className="text-sm font-medium text-gray-300">背景颜色</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={config.backgroundColor || "#050510"}
                    onChange={(e) => onUpdateConfig({ backgroundColor: e.target.value } as Partial<TConfig>)}
                    className="h-9 w-16 bg-transparent border border-gray-700 rounded cursor-pointer"
                  />
                  <input
                    type="text"
                    value={config.backgroundColor || "#050510"}
                    onChange={(e) => onUpdateConfig({ backgroundColor: e.target.value } as Partial<TConfig>)}
                    className="flex-1 bg-gray-900 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-planet-primary"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg mt-2">
                <label className="text-sm font-medium text-gray-300">背景音乐循环播放</label>
                <input
                  type="checkbox"
                  checked={config.loopBgm}
                  onChange={(e) => onUpdateConfig({ loopBgm: e.target.checked } as Partial<TConfig>)}
                  className="h-5 w-5 accent-planet-primary"
                />
              </div>

              {/* Sliders */}
              <SettingSlider
                label="自动开始延迟 (秒)"
                value={config.autoStartDelay / 1000}
                min={1}
                max={10}
                step={1}
                onChange={(v) => onUpdateConfig({ autoStartDelay: v * 1000 } as Partial<TConfig>)}
              />
              <SettingSlider
                label="展示持续时间 (秒)"
                value={config.spinDuration / 1000}
                min={1}
                max={10}
                step={1}
                onChange={(v) => onUpdateConfig({ spinDuration: v * 1000 } as Partial<TConfig>)}
              />
              <SettingSlider
                label="星球卡片数量"
                value={config.cardCount}
                min={50}
                max={500}
                step={10}
                onChange={(v) => onUpdateConfig({ cardCount: v } as Partial<TConfig>)}
              />

              <SettingSlider
                label="旋转速度"
                value={config.spinSpeedMax}
                min={0.01}
                max={0.2}
                step={0.01}
                onChange={(v) => onUpdateConfig({ spinSpeedMax: v } as Partial<TConfig>)}
              />

              <hr className="border-gray-700" />

              <SettingSlider
                label="轮换间隔 (秒)"
                value={config.swapInterval / 1000}
                min={1}
                max={10}
                step={1}
                onChange={(v) => onUpdateConfig({ swapInterval: v * 1000 } as Partial<TConfig>)}
              />
              <SettingSlider
                label="单次轮换数量"
                value={config.swapCount}
                min={5}
                max={50}
                step={5}
                onChange={(v) => onUpdateConfig({ swapCount: v } as Partial<TConfig>)}
              />
              <SettingSlider
                label="背景粒子数量"
                value={config.particleCount}
                min={100}
                max={3000}
                step={100}
                onChange={(v) => onUpdateConfig({ particleCount: v } as Partial<TConfig>)}
              />

              <div className="pt-4 border-t border-gray-700">
                <h3 className="text-xs font-bold text-gray-500 mb-3 uppercase tracking-wider">卡片外观配置</h3>
                <SettingSlider
                  label="卡片尺寸缩放"
                  value={config.cardScale}
                  min={0.5}
                  max={2.0}
                  step={0.1}
                  suffix="x"
                  onChange={(v) => onUpdateConfig({ cardScale: v } as Partial<TConfig>)}
                />
                <SettingSlider
                  label="头像大小系数"
                  value={config.avatarSize}
                  min={0.5}
                  max={1.3}
                  step={0.1}
                  suffix="x"
                  onChange={(v) => onUpdateConfig({ avatarSize: v } as Partial<TConfig>)}
                />
                <SettingSlider
                  label="昵称字体大小"
                  value={config.nicknameFontSize}
                  min={20}
                  max={60}
                  step={1}
                  suffix="px"
                  onChange={(v) => onUpdateConfig({ nicknameFontSize: v } as Partial<TConfig>)}
                />
                <SettingSlider
                  label="昵称最大显示长度"
                  value={config.nicknameLimit}
                  min={3}
                  max={12}
                  step={1}
                  suffix="字"
                  onChange={(v) => onUpdateConfig({ nicknameLimit: v } as Partial<TConfig>)}
                />
              </div>
            </>
          )}
          {activeTab === "text" && (
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-planet-primary uppercase tracking-wider border-b border-gray-700 pb-2">
                  顶部信息栏
                </h3>
                <TextInput label="主标题" value={config.text.title} onChange={(v) => handleTextChange("title", v)} />
                <TextInput
                  label="副标题"
                  value={config.text.subTitle}
                  onChange={(v) => handleTextChange("subTitle", v)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <TextInput
                    label="状态: 就绪"
                    value={config.text.statusIdle}
                    onChange={(v) => handleTextChange("statusIdle", v)}
                  />
                  <TextInput
                    label="状态: 启动中"
                    value={config.text.statusCountdown}
                    onChange={(v) => handleTextChange("statusCountdown", v)}
                  />
                  <TextInput
                    label="状态: 进行中"
                    value={config.text.statusSpinning}
                    onChange={(v) => handleTextChange("statusSpinning", v)}
                  />
                  <TextInput
                    label="状态: 暂停"
                    value={config.text.statusPaused}
                    onChange={(v) => handleTextChange("statusPaused", v)}
                  />
                  <TextInput
                    label="状态: 停止中"
                    value={config.text.statusStopping}
                    onChange={(v) => handleTextChange("statusStopping", v)}
                  />
                  <TextInput
                    label="状态: 结果"
                    value={config.text.statusResult}
                    onChange={(v) => handleTextChange("statusResult", v)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-planet-primary uppercase tracking-wider border-b border-gray-700 pb-2">
                  底部控制栏
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <TextInput
                    label="按钮: 启动"
                    value={config.text.btnStart}
                    onChange={(v) => handleTextChange("btnStart", v)}
                  />
                  <TextInput
                    label="按钮: 启动中"
                    value={config.text.btnStarting}
                    onChange={(v) => handleTextChange("btnStarting", v)}
                  />
                  <TextInput
                    label="按钮: 暂停"
                    value={config.text.btnPause}
                    onChange={(v) => handleTextChange("btnPause", v)}
                  />
                  <TextInput
                    label="按钮: 继续"
                    value={config.text.btnResume}
                    onChange={(v) => handleTextChange("btnResume", v)}
                  />
                  <TextInput
                    label="按钮: 停止"
                    value={config.text.btnStop}
                    onChange={(v) => handleTextChange("btnStop", v)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-planet-primary uppercase tracking-wider border-b border-gray-700 pb-2">
                  结果弹窗
                </h3>
                <TextInput
                  label="标签文本"
                  value={config.text.modalTag}
                  onChange={(v) => handleTextChange("modalTag", v)}
                />
                <TextInput
                  label="主标题"
                  value={config.text.modalTitle}
                  onChange={(v) => handleTextChange("modalTitle", v)}
                />
                <TextInput
                  label="副标题"
                  value={config.text.modalSubTitle}
                  onChange={(v) => handleTextChange("modalSubTitle", v)}
                />
                <TextInput
                  label="感谢语"
                  value={config.text.modalMessage}
                  onChange={(v) => handleTextChange("modalMessage", v)}
                />
                <div className="grid grid-cols-3 gap-4">
                  <TextInput
                    label="按钮: 自动开始"
                    value={config.text.btnAutoStart}
                    onChange={(v) => handleTextChange("btnAutoStart", v)}
                  />
                  <TextInput
                    label="按钮: 等待"
                    value={config.text.btnWait}
                    onChange={(v) => handleTextChange("btnWait", v)}
                  />
                  <TextInput
                    label="按钮: 下一轮"
                    value={config.text.btnNext}
                    onChange={(v) => handleTextChange("btnNext", v)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-planet-primary uppercase tracking-wider border-b border-gray-700 pb-2">
                  其他提示
                </h3>
                <TextInput
                  label="演示数据提示"
                  value={config.text.msgDemoData}
                  onChange={(v) => handleTextChange("msgDemoData", v)}
                />
              </div>
            </div>
          )}
          {activeTab === "extra" && renderExtra && (
            <div className="space-y-6">{renderExtra(config, onUpdateConfig)}</div>
          )}
        </div>

        <div className="p-4 border-t border-gray-700 flex justify-between items-center">
          <button onClick={onReset} className="text-red-400 hover:text-red-300 text-sm transition px-2">
            恢复默认
          </button>
          <button
            onClick={onClose}
            className="bg-gradient-to-r from-[#ff7eb3] to-[#1dd1a1] text-white px-6 py-2 rounded font-bold text-sm shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper Component for Sliders
export function SettingSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  suffix = ""
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
  suffix?: string;
}) {
  return (
    <div>
      <label className="block text-sm text-gray-400 mb-1">
        {label} (<span className="text-planet-primary">{value.toFixed(step < 1 ? 2 : 0)}</span>
        {suffix})
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-planet-primary"
      />
    </div>
  );
}

export function TextInput({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs text-gray-500 mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-planet-primary transition"
      />
    </div>
  );
}
