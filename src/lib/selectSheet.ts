export function selectSheet(file: string, names: string[]): Promise<string> {
  return new Promise(resolve => {
    const dialog = document.createElement("dialog");
    dialog.className = "sheet-choice";
    dialog.setAttribute("aria-label", "Choose worksheet");
    const label = document.createElement("label");
    label.textContent = "Choose a worksheet from " + file;
    const select = document.createElement("select");
    for (const name of names) select.add(new Option(name, name));
    label.append(select);
    const cancel = document.createElement("button");
    cancel.textContent = "Cancel";
    cancel.onclick = () => dialog.close();
    const confirm = document.createElement("button");
    confirm.textContent = "Load worksheet";
    confirm.onclick = () => dialog.close(select.value);
    dialog.append(label, cancel, confirm);
    dialog.onclose = () => {
      dialog.remove();
      resolve(dialog.returnValue);
    };
    document.body.append(dialog);
    dialog.showModal();
  });
}
