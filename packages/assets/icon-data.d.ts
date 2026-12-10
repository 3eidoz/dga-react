/** The data of one icon, as exported by `@mashrabiya-ui/assets/icons/<style>/<name>`. Pass it to `Icon`. */
export interface IconData {
  /** Stable asset id, for example "icon/stroke/arrow-left-01". */
  readonly id: string;
  readonly width: number;
  readonly height: number;
  /** True when the icon points left or right and should be mirrored in right-to-left pages. */
  readonly directional: boolean;
  readonly paths: readonly {
    readonly d: string;
    readonly evenodd?: boolean;
    /** Set only on multicolor icons. Monochrome icons follow the text color. */
    readonly fill?: string;
    readonly opacity?: number;
  }[];
}
declare const icon: IconData;
export default icon;
