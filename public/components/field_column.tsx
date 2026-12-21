import { clone } from 'lodash';
import React, { useEffect } from 'react';
import { i18n } from '@kbn/i18n';
import type { EuiButtonIconProps } from '@elastic/eui';
import { EuiDraggable, EuiIconTip, EuiSpacer, EuiAccordion, EuiToolTip, EuiButtonIcon } from '@elastic/eui';
import type { DataViewField } from '@kbn/data-views-plugin/common';

import { TextInputOption } from './text_input';
import { FieldParamEditor } from './field';


export interface FieldColumn {
  label: string;
  field: DataViewField;
  enabled: boolean;
  brandNew?: boolean;
}

function setFieldColumnParam(paramName: string, paramValue: any, fieldColumns: FieldColumn[], fieldColumnToUpdate: FieldColumn, setFieldColumns) {
  const newList = fieldColumns.map(fieldColumn => {
    if (fieldColumn === fieldColumnToUpdate) {
      const updatedFieldColumn = clone(fieldColumnToUpdate);
      updatedFieldColumn[paramName] = paramValue;
      return updatedFieldColumn;
    }
    else {
      return fieldColumn;
    }
  });
  setFieldColumns(newList);
}

function removeFieldColumn(fieldColumns: FieldColumn[], fieldColumnToRemove: FieldColumn, setFieldColumns) {
  const newList = fieldColumns.filter(fieldColumn => fieldColumn !== fieldColumnToRemove);
  setFieldColumns(newList);
}

function renderButtons (fieldColumn, fieldColumns, showError, setValue, setFieldColumns, dragHandleProps) {
  interface ActionIcon {
    id: string;
    type: string;
    tooltip: string;
    color?: string;
    disabled?: boolean;
    onClick?: () => void;
  }
  const actionIcons: ActionIcon[] = [];

  if (showError) {
    actionIcons.push({
      id: 'hasErrors',
      color: 'danger',
      type: 'alert',
      tooltip: i18n.translate('enhancedTable.params.fieldColumns.errorsAriaLabel', {
        defaultMessage: 'Field column has errors',
      })
    });
  }

  if (fieldColumns.length > 1 && fieldColumn.enabled) {
    actionIcons.push({
      id: 'disableFieldColumn',
      color: 'text',
      disabled: false,
      type: 'eye',
      onClick: () => setValue('enabled', false),
      tooltip: i18n.translate('enhancedTable.params.fieldColumns.disableColumnButtonTooltip', {
        defaultMessage: 'Disable column',
      })
    });
  }
  if (!fieldColumn.enabled) {
    actionIcons.push({
      id: 'enableFieldColumn',
      color: 'text',
      type: 'eyeSlash',
      onClick: () => setValue('enabled', true),
      tooltip: i18n.translate('enhancedTable.params.fieldColumns.enableColumnButtonTooltip', {
        defaultMessage: 'Enable column',
      })
    });
  }
  if (fieldColumns.length > 1) {
    actionIcons.push({
      id: 'dragHandle',
      color: 'text',
      type: 'dragVertical',
      tooltip: i18n.translate('enhancedTable.params.fieldColumns.modifyPriorityButtonTooltip', {
        defaultMessage: 'Modify order by dragging',
      })
    });
  }
  if (fieldColumns.length > 1) {
    actionIcons.push({
      id: 'removeFieldColumn',
      color: 'danger',
      type: 'cross',
      onClick: () => removeFieldColumn(fieldColumns, fieldColumn, setFieldColumns),
      tooltip: i18n.translate('enhancedTable.params.fieldColumns.removeColumnButtonTooltip', {
        defaultMessage: 'Remove column',
      })
    });
  }

  return (
    <div {...dragHandleProps}>
      {actionIcons.map(icon => {
        if (icon.id === 'dragHandle') {
          return (
            <EuiIconTip
              key={icon.id}
              type={icon.type}
              content={icon.tooltip}
              iconProps={{
                ['aria-label']: icon.tooltip
              }}
              position="bottom"
            />
          );
        }

        return (
          <EuiToolTip key={icon.id} position="bottom" content={icon.tooltip} disableScreenReaderOutput>
            <EuiButtonIcon
              disabled={icon.disabled}
              iconType={icon.type}
              color={icon.color as EuiButtonIconProps['color']}
              onClick={icon.onClick}
              aria-label={icon.tooltip}
            />
          </EuiToolTip>
        );
      })}
    </div>
  );
}

function FieldColumnEditor({
  fieldColumns,
  fieldColumn,
  index,
  setFieldColumns,
  aggs,
  setValidity
}) {

  const setValue = (paramName, paramValue) => setFieldColumnParam(paramName, paramValue, fieldColumns, fieldColumn, setFieldColumns);
  const [isEditorOpen, setIsEditorOpen] = React.useState(fieldColumn.brandNew);
  const [validState, setValidState] = React.useState(true);
  const [showValidation, setShowValidation] = React.useState(false);
  const showDescription = !isEditorOpen && validState;
  const showError = !isEditorOpen && !validState;
  const isFieldValid = fieldColumn.field !== undefined;

  if (fieldColumn.brandNew) {
    fieldColumn.brandNew = undefined;
  }

  const buttonContent = (
    <>
      Field col {showDescription && <span>{fieldColumn.label || fieldColumn.field.name}</span>}
    </>
  );

  const onToggle = React.useCallback(
    (isOpen: boolean) => {
      setIsEditorOpen(isOpen);
      setShowValidation(true);
    },
    []
  );

  useEffect(() => {
    setValidity(isFieldValid);
    setValidState(isFieldValid);
  }, [isFieldValid, setValidity, setValidState]);

  return (
    <>
      <EuiDraggable
        key={index}
        index={index}
        draggableId={`document_table_field_columns_draggable_${index}`}
        customDragHandle={true}
      >
        {provided => (
          <EuiAccordion
            id={`document_table_field_columns_accordion_${index}`}
            initialIsOpen={isEditorOpen}
            buttonContent={buttonContent}
            buttonClassName="eui-textTruncate"
            buttonContentClassName="visEditorSidebar__aggGroupAccordionButtonContent eui-textTruncate"
            className="visEditorSidebar__section visEditorSidebar__collapsible visEditorSidebar__collapsible--marginBottom"
            aria-label={i18n.translate('enhancedTable.params.fieldColumns.toggleEditorButtonAriaLabel', {
              defaultMessage: 'Toggle field column editor'
            })}
            extraAction={renderButtons(fieldColumn, fieldColumns, showError, setValue, setFieldColumns, provided.dragHandleProps)}
            onToggle={onToggle}
          >
            <>
              <EuiSpacer size="m" />

              <FieldParamEditor
                DataViewFields = {aggs.indexPattern.fields}
                showValidation = { showValidation }
                value={fieldColumn.field}
                setValue={ value => setValue('field', value)}
              />

              <TextInputOption
                label={i18n.translate('enhancedTable.params.fieldColumns.label', {
                  defaultMessage: 'Label',
                })}
                paramName="label"
                value={fieldColumn.label}
                setValue={setValue}
              />

            </>
          </EuiAccordion>
        )}
      </EuiDraggable>
    </>
  );
}

export { FieldColumnEditor };
