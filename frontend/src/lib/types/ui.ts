/**
 * Common UI component type definitions
 */

export interface LabelProps {
  /**
   * The text content of the label
   */
  text: string;
  
  /**
   * Optional HTML for attribute to associate with form elements
   */
  for?: string;
}

export interface CheckboxProps {
  /**
   * The ID of the checkbox
   */
  id: string;
  
  /**
   * Whether the checkbox is checked
   */
  checked: boolean;
  
  /**
   * Label text for the checkbox
   */
  label: string;
}

export interface SelectProps {
  /**
   * The ID of the select element
   */
  id: string;
  
  /**
   * Current value of the select
   */
  value: string;
  
  /**
   * Label text for the select
   */
  label: string;
  
  /**
   * Array of option values
   */
  options: Array<{
    value: string;
    label: string;
  }>;
}

export interface LegendItemProps {
  /**
   * The text content to display
   */
  text: string;
  
  /**
   * The variant/status of this legend item
   */
  variant: 'missing' | 'count-differs' | 'component-differs' | 'different' | 'default';
}

export interface ProcessFlowNameProps {
  /**
   * The name to display
   */
  name: string;
}

export interface ProcessFlowDescProps {
  /**
   * The description text
   */
  text: string | null;
}
