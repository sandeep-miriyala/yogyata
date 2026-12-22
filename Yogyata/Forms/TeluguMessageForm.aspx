<%@ Page Language="C#" AutoEventWireup="true" CodeFile="TeluguMessageForm.aspx.cs" Inherits="Yogyata_Forms_TeluguMessageForm" %>

<!DOCTYPE html>

<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>Telugu Message Form</title>
</head>
<body>
    <form id="form1" runat="server" method="post" enctype="multipart/form-data">
    <div>
    <table>
    <tr>
    <td>
    <asp:Label ID="lblText" runat="server" Text="సందేశం"></asp:Label>
    </td>
    <td>
    <asp:TextBox ID="txtMessage" runat="server" TextMode="MultiLine"></asp:TextBox>
    </td>
    </tr>
    <tr>
    <td>
    <asp:RequiredFieldValidator ID="valMessage" ControlToValidate="txtMessage" runat="server"
       ErrorMessage="సందేశం ఖాళీ.....(Message is Empty)" ValidationGroup="req">
    </asp:RequiredFieldValidator>
    </td>
    </tr>
    <tr>
    <td>
    <asp:Button ID="BttnSubmit" runat="server" OnClick="BttnSubmit_Click" ValidationGroup="req"
    Text="పంపు(Submit)" />
    </td>
    </tr>
    <tr>
    <td>
    <asp:Label ID="LblMessage" runat="server" ForeColor="Red" Font-Bold="true"></asp:Label>
    </td>
    </tr>
    </table>
    </div>
    </form>
</body>
</html>
